"""
Tool Calling Dispatch Loop & Pure-Python 10-Step RAG Pipeline
Implements:
  - calculator(expression) using AST parsing (no eval)
  - get_weather(city) via Open-Meteo API
  - ToolRegistry with argument validation, retries, and max-calls guard
  - RAG Chunker, Hash/Trigram Embeddings, Cosine Similarity, Hybrid Re-rank & Citations
"""

import ast
import json
import math
import operator
import re
import time
import urllib.parse
import urllib.request
from typing import Callable, Dict, List, Tuple


_SAFE_OPS = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.Mod: operator.mod,
    ast.USub: operator.neg,
    ast.UAdd: operator.pos,
}


def calculator(expression: str) -> float:
    """Safely evaluate basic arithmetic expressions via Python AST."""
    tree = ast.parse(expression.strip(), mode="eval")

    def _eval(node: ast.AST) -> float:
        if isinstance(node, ast.Expression):
            return _eval(node.body)
        if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
            return float(node.value)
        if isinstance(node, ast.BinOp) and type(node.op) in _SAFE_OPS:
            return _SAFE_OPS[type(node.op)](_eval(node.left), _eval(node.right))
        if isinstance(node, ast.UnaryOp) and type(node.op) in _SAFE_OPS:
            return _SAFE_OPS[type(node.op)](_eval(node.operand))
        raise ValueError("Unsupported operation in calculator expression.")

    result = _eval(tree)
    return round(result, 6)


def get_weather(city: str) -> Dict[str, object]:
    """Fetch live weather for a city using Open-Meteo (no API key required)."""
    clean_city = city.strip()
    if not clean_city:
        raise ValueError("city must be non-empty.")
    geo_url = (
        "https://geocoding-api.open-meteo.com/v1/search?name="
        + urllib.parse.quote(clean_city)
        + "&count=1&language=en&format=json"
    )
    with urllib.request.urlopen(geo_url, timeout=6) as resp:
        geo = json.loads(resp.read().decode("utf-8"))
    results = geo.get("results") or []
    if not results:
        return {"status": "not_found", "city": clean_city}
    place = results[0]
    wx_url = (
        f"https://api.open-meteo.com/v1/forecast?latitude={place['latitude']}"
        f"&longitude={place['longitude']}&current=temperature_2m,relative_humidity_2m,wind_speed_10m"
    )
    with urllib.request.urlopen(wx_url, timeout=6) as resp:
        wx = json.loads(resp.read().decode("utf-8"))
    cur = wx.get("current") or {}
    return {
        "status": "ok",
        "city": place.get("name"),
        "temperature_c": cur.get("temperature_2m"),
        "humidity_pct": cur.get("relative_humidity_2m"),
        "wind_kmh": cur.get("wind_speed_10m"),
    }


class ToolRegistry:
    def __init__(self, max_calls_per_turn: int = 4):
        self.max_calls_per_turn = max_calls_per_turn
        self.handlers: Dict[str, Tuple[Callable[..., object], List[str]]] = {
            "calculator": (lambda expression: {"result": calculator(expression)}, ["expression"]),
            "get_weather": (lambda city: get_weather(city), ["city"]),
        }

    def execute_batch(self, calls: List[Tuple[str, Dict[str, object]]], max_retries: int = 1) -> List[Dict[str, object]]:
        traces: List[Dict[str, object]] = []
        for name, args in calls[: self.max_calls_per_turn]:
            t0 = time.perf_counter()
            if name not in self.handlers:
                traces.append({"name": name, "status": "error", "result": f"Unknown tool: {name}", "ms": 0})
                continue
            fn, req_keys = self.handlers[name]
            missing = [k for k in req_keys if not args.get(k)]
            if missing:
                traces.append({"name": name, "status": "error", "result": f"Missing args: {missing}", "ms": 0})
                continue
            last_err = None
            for _ in range(max_retries + 1):
                try:
                    out = fn(**args)
                    traces.append({
                        "name": name,
                        "status": "ok",
                        "result": out,
                        "ms": round((time.perf_counter() - t0) * 1000),
                    })
                    last_err = None
                    break
                except Exception as exc:
                    last_err = str(exc)
            if last_err:
                traces.append({
                    "name": name,
                    "status": "error",
                    "result": last_err,
                    "ms": round((time.perf_counter() - t0) * 1000),
                })
        return traces


def chunk_text(text: str, chunk_size: int = 320, overlap: int = 60) -> List[str]:
    clean = re.sub(r"\s+", " ", text).strip()
    if not clean:
        return []
    if len(clean) <= chunk_size:
        return [clean]
    chunks: List[str] = []
    start = 0
    while start < len(clean):
        end = min(len(clean), start + chunk_size)
        chunks.append(clean[start:end].strip())
        if end >= len(clean):
            break
        start = max(start + 1, end - overlap)
    return chunks


def local_embed(text: str, dim: int = 96) -> List[float]:
    vec = [0.0] * dim
    tokens = re.findall(r"[a-z0-9]+", text.lower())
    for tok in tokens:
        idx = sum(ord(ch) * (i + 1) for i, ch in enumerate(tok)) % dim
        vec[idx] += 1.0
    norm = math.sqrt(sum(v * v for v in vec))
    return [v / norm for v in vec] if norm > 0 else vec


def cosine_sim(a: List[float], b: List[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na > 0 and nb > 0 else 0.0


def search_rag(query: str, chunks: List[Dict[str, object]], top_k: int = 3) -> List[Dict[str, object]]:
    q_vec = local_embed(query)
    q_terms = set(re.findall(r"[a-z0-9]{2,}", query.lower()))
    scored = []
    for ch in chunks:
        c_vec = ch.get("embedding") or local_embed(str(ch["text"]))
        vec_score = max(0.0, cosine_sim(q_vec, c_vec))
        hay = str(ch["text"]).lower()
        lex = sum(1 for t in q_terms if t in hay) / max(1, len(q_terms))
        combined = 0.65 * vec_score + 0.35 * lex
        scored.append({**ch, "score": round(combined, 4)})
    scored.sort(key=lambda item: float(item["score"]), reverse=True)
    return scored[:top_k]
