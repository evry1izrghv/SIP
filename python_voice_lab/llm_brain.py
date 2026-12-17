"""
Modular LLM Brain, Voice-Quality Linter, Consolidated Retry Helper & Sliding Window Memory
Implements:
  - llm(transcript, system_prompt=None)
  - call_llm(system_prompt, user_text, temperature=0.3, max_tokens=300, messages=None)
  - call_llm_with_retry(...) consolidating resilient/safe/backoff retries
  - word_count(), has_markdown(), has_lists(), voice_analysis()
  - get_history_window(), chat(), show_conversation(), clear_history()
"""

import os
import re
import time
from typing import Callable, Dict, List, Optional, Tuple


DEFAULT_VOICE_PROMPT = (
    "You are SurakshaVoice, a friendly voice assistant for Indian users. "
    "Keep replies concise (1-2 spoken sentences) because they will be read aloud. "
    "Never use lists, markdown, hashtags, or parentheses."
)

PROMPT_A_GENERIC = "You are a helpful AI assistant."
PROMPT_B_VOICE = (
    "You are Mira, the voice concierge. Speak in 1-2 brief sentences. "
    "Be warm and direct. Never use lists, markdown, or parentheses."
)

TRANSIENT_CODES = ("503", "UNAVAILABLE", "429", "RESOURCE_EXHAUSTED", "500", "502", "504")


def word_count(text: str) -> int:
    if not text:
        return 0
    return len(re.findall(r"\b\w+(?:[-']\w+)*\b", text))


def has_markdown(text: str) -> bool:
    if not text:
        return False
    patterns = [
        r"```",
        r"(?m)^\s{0,3}#{1,6}\s+",
        r"\*\*.*?\*\*|__.*?__",
        r"(?<!\w)\*[^*\n]+\*(?!\w)|(?<!\w)_[^_\n]+_(?!\w)",
        r"\[[^\]]+\]\([^)]+\)",
    ]
    return any(re.search(p, text) for p in patterns)


def has_lists(text: str) -> bool:
    if not text:
        return False
    return bool(re.search(r"(?m)^\s*(?:[-*+]|\d+\.)\s+", text))


def voice_analysis(text: str) -> str:
    wc = word_count(text)
    md_flag = has_markdown(text)
    list_flag = has_lists(text)
    paren_flag = "(" in text or ")" in text
    issues: List[str] = []
    if wc > 40:
        issues.append(f"Too long ({wc} words). Voice replies should be under 30-40 words.")
    if md_flag:
        issues.append("Contains markdown characters (*, _, #). TTS will read these aloud.")
    if list_flag:
        issues.append("Contains list formatting. TTS will read bullet markers aloud.")
    if paren_flag:
        issues.append("Contains parentheses.")
    if not issues:
        return f"Voice-friendly ({wc} words, no markdown, no lists)"
    return " | ".join(issues)


def call_llm(
    system_prompt: str,
    user_text: str,
    temperature: float = 0.3,
    max_tokens: int = 300,
    messages: Optional[List[Dict[str, str]]] = None,
    provider: str = "gemini",
    model: Optional[str] = None,
) -> Tuple[str, int]:
    """Unified single-turn / multi-turn LLM call across Gemini and OpenAI GPT-4o-mini."""
    start = time.perf_counter()

    if provider == "openai":
        from openai import OpenAI  # type: ignore

        client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY", "").strip())
        msg_list: List[Dict[str, str]] = [{"role": "system", "content": system_prompt}]
        if messages:
            msg_list.extend({"role": m["role"], "content": m["content"]} for m in messages)
        else:
            msg_list.append({"role": "user", "content": user_text})
        resp = client.chat.completions.create(
            model=model or "gpt-4o-mini",
            messages=msg_list,
            temperature=temperature,
            max_tokens=max_tokens,
        )
        reply = (resp.choices[0].message.content or "").strip()
    elif provider == "gemini":
        from google import genai  # type: ignore

        client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY", "").strip())
        target_model = model or "gemini-3.5-flash-lite"
        if messages:
            input_data = [
                {
                    "role": "model" if m["role"] == "assistant" else "user",
                    "parts": [{"text": m["content"]}],
                }
                for m in messages
            ]
        else:
            input_data = user_text
        resp = client.models.generate_content(
            model=target_model,
            contents=input_data,
            config={
                "system_instruction": system_prompt,
                "max_output_tokens": max_tokens,
                "temperature": temperature,
            },
        )
        reply = (resp.text or "").strip()
    else:
        raise ValueError(f"Unsupported provider: {provider}")

    latency_ms = round((time.perf_counter() - start) * 1000)
    return reply, latency_ms


def call_llm_with_retry(
    system_prompt: str,
    user_text: str,
    temperature: float = 0.3,
    max_tokens: int = 300,
    messages: Optional[List[Dict[str, str]]] = None,
    provider: str = "gemini",
    max_retries: int = 3,
    delay_sec: float = 0.0,
    call_fn: Optional[Callable[..., Tuple[str, int]]] = None,
) -> Tuple[str, int]:
    """Consolidated exponential-backoff retry mechanism for transient 429/5xx LLM errors."""
    if delay_sec > 0:
        time.sleep(delay_sec)
    invoker = call_fn or call_llm
    for attempt in range(max_retries + 1):
        try:
            return invoker(
                system_prompt,
                user_text,
                temperature=temperature,
                max_tokens=max_tokens,
                messages=messages,
                provider=provider,
            )
        except Exception as exc:
            msg = str(exc)
            is_transient = any(code in msg for code in TRANSIENT_CODES)
            if is_transient and attempt < max_retries:
                time.sleep(2 ** attempt)
                continue
            raise
    raise RuntimeError("Unreachable retry state")


def llm(transcript: str, system_prompt: Optional[str] = None, provider: str = "gemini") -> str:
    """Single-turn convenience helper: transcript -> spoken reply."""
    reply, _ = call_llm_with_retry(system_prompt or DEFAULT_VOICE_PROMPT, transcript, provider=provider)
    return reply


class ConversationMemorySession:
    """4-tier sliding-window conversation manager matching Session 4 Labs."""

    def __init__(self, system_prompt: str = DEFAULT_VOICE_PROMPT, window_size: int = 4, history_enabled: bool = True):
        self.system_prompt = system_prompt
        self.window_size = window_size
        self.history_enabled = history_enabled
        self.conversation: List[Dict[str, object]] = []

    def get_history_window(self) -> List[Dict[str, str]]:
        if not self.history_enabled:
            return []
        max_msgs = self.window_size * 2
        sliced = self.conversation[-max_msgs:] if len(self.conversation) > max_msgs else list(self.conversation)
        return [{"role": str(m["role"]), "content": str(m["content"])} for m in sliced]

    def chat(
        self,
        user_text: str,
        provider: str = "gemini",
        call_fn: Optional[Callable[..., Tuple[str, int]]] = None,
    ) -> Tuple[str, int]:
        window = self.get_history_window()
        msgs = window + [{"role": "user", "content": user_text}]
        reply, ms = call_llm_with_retry(
            self.system_prompt,
            user_text,
            temperature=0.3,
            messages=msgs,
            provider=provider,
            call_fn=call_fn,
        )
        self.conversation.append({"role": "user", "content": user_text})
        self.conversation.append({"role": "assistant", "content": reply, "latency_ms": ms})
        return reply, ms

    def show_conversation(self) -> str:
        window = self.get_history_window()
        start_idx = len(self.conversation) - len(window)
        turn = len(self.conversation) // 2
        lines = [
            f"Turn {turn} | History: {'ON' if self.history_enabled else 'OFF'} | "
            f"Window: {self.window_size} turns | Messages in prompt: {len(window) + 1} (incl. system)",
            "---",
        ]
        for i, m in enumerate(self.conversation):
            tag = "" if i >= start_idx else " (outside window)"
            role_label = "You" if m["role"] == "user" else "Agent"
            lat = f" ({m.get('latency_ms', '?')} ms)" if m["role"] == "assistant" else ""
            lines.append(f"{role_label}: {m['content']}{lat}{tag}")
        return "\n".join(lines)

    def clear_history(self) -> None:
        self.conversation = []
