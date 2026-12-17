import type {ToolCallTrace} from '../src/types';

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, {type: string; description: string; enum?: string[]}>;
    required: string[];
  };
  timeoutMs: number;
  handler: (args: Record<string, unknown>) => Promise<Record<string, unknown>>;
}

export const MAX_TOOLS_PER_TURN = 4;

/**
 * Safe recursive-descent arithmetic expression evaluator (supports +, -, *, /, %, parentheses).
 * Never uses eval() or dynamic Function().
 */
export function evaluateSafeMathExpression(expression: string): number {
  const clean = expression.replace(/\s+/g, '');
  if (!clean || clean.length > 120 || !/^[0-9+\-*/().%]+$/.test(clean)) {
    throw new Error('Expression contains unsupported characters. Use numbers and + - * / ( ) only.');
  }

  let pos = 0;

  const parseExpression = (): number => {
    let val = parseTerm();
    while (pos < clean.length && (clean[pos] === '+' || clean[pos] === '-')) {
      const op = clean[pos++];
      const right = parseTerm();
      val = op === '+' ? val + right : val - right;
    }
    return val;
  };

  const parseTerm = (): number => {
    let val = parseFactor();
    while (pos < clean.length && (clean[pos] === '*' || clean[pos] === '/' || clean[pos] === '%')) {
      const op = clean[pos++];
      const right = parseFactor();
      if (op === '*') val *= right;
      else if (op === '/') {
        if (right === 0) throw new Error('Division by zero.');
        val /= right;
      } else {
        if (right === 0) throw new Error('Modulo by zero.');
        val %= right;
      }
    }
    return val;
  };

  const parseFactor = (): number => {
    if (clean[pos] === '+') {
      pos++;
      return parseFactor();
    }
    if (clean[pos] === '-') {
      pos++;
      return -parseFactor();
    }
    if (clean[pos] === '(') {
      pos++;
      const inner = parseExpression();
      if (clean[pos] !== ')') throw new Error('Unmatched opening parenthesis.');
      pos++;
      return inner;
    }
    const start = pos;
    let seenDot = false;
    while (pos < clean.length && (/[0-9]/.test(clean[pos]) || (clean[pos] === '.' && !seenDot))) {
      if (clean[pos] === '.') seenDot = true;
      pos++;
    }
    if (start === pos) {
      throw new Error(`Unexpected token near index ${pos}.`);
    }
    const num = Number(clean.slice(start, pos));
    if (!Number.isFinite(num)) throw new Error('Invalid number.');
    return num;
  };

  const result = parseExpression();
  if (pos < clean.length) {
    throw new Error(`Unexpected trailing character "${clean[pos]}".`);
  }
  return Number(result.toFixed(6));
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 6000): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {signal: ctrl.signal});
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export const SERVER_TOOLS: ToolDefinition[] = [
  {
    name: 'get_weather',
    description:
      'Look up current real-time temperature, humidity, and wind conditions for an Indian or global city.',
    parameters: {
      type: 'object',
      properties: {
        city: {
          type: 'string',
          description: 'City name such as Mumbai, Delhi, Bengaluru, Gwalior, or Jaipur.',
        },
      },
      required: ['city'],
    },
    timeoutMs: 6500,
    handler: async (args) => {
      const city = typeof args.city === 'string' ? args.city.trim() : '';
      if (!city || city.length > 80) {
        throw new Error('city must be a non-empty string under 80 characters.');
      }

      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
      const geo = (await fetchJsonWithTimeout(geoUrl, 5000)) as {
        results?: Array<{name: string; country?: string; latitude: number; longitude: number}>;
      };
      const place = geo.results?.[0];
      if (!place) {
        return {status: 'not_found', city, message: `Could not find coordinates for "${city}".`};
      }

      const wxUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;
      const wx = (await fetchJsonWithTimeout(wxUrl, 5000)) as {
        current?: {
          temperature_2m?: number;
          relative_humidity_2m?: number;
          wind_speed_10m?: number;
          weather_code?: number;
        };
      };
      return {
        status: 'ok',
        city: place.name,
        country: place.country || '',
        temperatureC: wx.current?.temperature_2m,
        humidityPercent: wx.current?.relative_humidity_2m,
        windKmh: wx.current?.wind_speed_10m,
        source: 'open-meteo',
      };
    },
  },
  {
    name: 'calculator',
    description:
      'Safely compute arithmetic expressions like transaction totals, EMI sums, percentages, or fraud loss amounts.',
    parameters: {
      type: 'object',
      properties: {
        expression: {
          type: 'string',
          description: 'Arithmetic expression using digits and + - * / ( ), e.g. "45000 - 12500".',
        },
      },
      required: ['expression'],
    },
    timeoutMs: 1500,
    handler: async (args) => {
      const expr = typeof args.expression === 'string' ? args.expression.trim() : '';
      const value = evaluateSafeMathExpression(expr);
      return {status: 'ok', expression: expr, value};
    },
  },
  {
    name: 'lookup_upi_safety_protocol',
    description:
      'Retrieve safe, deterministic India-specific banking help for suspected UPI fraud, lost phone or card, pending payments, account access, and scam reports. Never performs a real bank action.',
    parameters: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          description: 'Incident category keyword',
          enum: [
            'unauthorized_upi',
            'otp_pin_phishing',
            'remote_access_scam',
            'qr_collect_scam',
            'digital_arrest',
            'fake_helpline',
            'lost_phone',
            'lost_card',
            'pending_upi',
            'wrong_transfer',
            'account_access',
            'bank_complaint',
          ],
        },
      },
      required: ['category'],
    },
    timeoutMs: 1500,
    handler: async (args) => {
      const category = typeof args.category === 'string' ? args.category : 'unauthorized_upi';
      const protocols: Record<string, {helpline: string; portal: string; steps: string[]}> = {
        lost_phone: {
          helpline: 'Your bank and mobile carrier through their official channels; call 1930 if an unauthorised debit occurred.',
          portal: 'Use the device maker’s official find/lock service and your carrier’s official SIM-block process.',
          steps: [
            'From another trusted device, lock or wipe the lost phone and ask your carrier to suspend the SIM.',
            'Contact your bank and UPI apps through official support to secure access and affected payment channels. Call 1930 promptly if money was taken.',
          ],
        },
        lost_card: {
          helpline: 'Your bank using the official app or verified number printed on the card/passbook.',
          portal: 'Use the bank’s official app or branch to hotlist the card and request a replacement.',
          steps: [
            'Block or hotlist the lost card immediately through the bank’s official channel.',
            'Review recent transactions and report any unauthorised debit to the bank; call 1930 if it is cyber fraud. Never share an OTP, PIN, or CVV.',
          ],
        },
        pending_upi: {
          helpline: 'The UPI app’s official transaction Help flow and your linked bank.',
          portal: 'Check the transaction in the UPI app and use its Help/complaint option; NPCI information: https://www.npci.org.in/complaint-status.',
          steps: [
            'Check the transaction status in your UPI app history and use its official Help option if it is pending, failed, or debited without credit.',
            'Avoid paying again until the status is clear. Contact the linked bank if unresolved; reversal times vary, so do not promise a fixed date.',
          ],
        },
        wrong_transfer: {
          helpline: 'Your sending bank and UPI app through official support.',
          portal: 'Raise a formal dispute in the UPI app and provide the transaction ID/UTR directly to the bank.',
          steps: [
            'Contact the sending bank and UPI app immediately with the transaction ID/UTR and request a formal dispute.',
            'A completed transfer is not guaranteed to be reversible. Ignore recovery agents requesting a fee, OTP, PIN, or screen sharing.',
          ],
        },
        account_access: {
          helpline: 'Your bank’s official app, verified phone number, or branch.',
          portal: 'Only the bank can confirm why an account is locked/frozen or restore access.',
          steps: [
            'Ask your bank through an official channel why access is blocked and what verified steps or documents are needed.',
            'Do not share OTPs, PINs, CVV, passwords, or remote-access permissions. SurakshaVoice cannot unlock or freeze a real account.',
          ],
        },
        bank_complaint: {
          helpline: 'First use your bank’s official complaint channel and keep its acknowledgement.',
          portal: 'If unresolved or unsatisfactory, check eligibility and current timelines at https://cms.rbi.org.in.',
          steps: [
            'Lodge the complaint with the bank first and save the acknowledgement/reference number.',
            'If no reply arrives within the applicable timeline or the reply is unsatisfactory, check current RBI Integrated Ombudsman eligibility before filing through CMS.',
          ],
        },
        unauthorized_upi: {
          helpline: '1930',
          portal: 'https://cybercrime.gov.in',
          steps: [
            'Call 1930 promptly and report at https://cybercrime.gov.in. Keep the transaction ID/UTR, date, time, amount, and evidence ready for official channels.',
            'Contact your bank through its official app, card/passbook number, or verified website to report the debit and ask how to secure affected channels.',
            'An acknowledgement does not guarantee a freeze or recovery. Never share an OTP, PIN, CVV, or password with this assistant or a caller.',
          ],
        },
        otp_pin_phishing: {
          helpline: '1930',
          portal: 'https://cybercrime.gov.in',
          steps: [
            'Do not share the OTP, PIN, or password. If credentials were exposed, contact your bank through its official channel to secure the account and payment channels.',
            'If an unauthorised debit occurred, call 1930 promptly and report it at https://cybercrime.gov.in.',
            'Use a trusted device and never install remote-access software at a caller’s request.',
          ],
        },
        remote_access_scam: {
          helpline: '1930',
          portal: 'https://cybercrime.gov.in',
          steps: [
            'End the call, disconnect the affected device from the internet, and do not use it for banking while it may be compromised.',
            'From another trusted device, contact your bank through its official channel. Revoke or remove remote-access software before using the affected device again; report an unauthorised debit to 1930 promptly.',
          ],
        },
        qr_collect_scam: {
          helpline: '1930',
          portal: 'https://cybercrime.gov.in',
          steps: [
            'Receiving money does not require scanning a QR code or entering a UPI PIN. A collect request asks you to authorise a payment.',
            'Approve only a request you initiated after checking the recipient and amount. If an unauthorised debit occurred, contact your bank and 1930 promptly.',
          ],
        },
        digital_arrest: {
          helpline: '1930',
          portal: 'https://cybercrime.gov.in',
          steps: [
            'Treat calls claiming to place you under “digital arrest,” especially demands to transfer money or join a video call, as scams. Do not pay or share banking details.',
            'End the call and independently verify any law-enforcement claim through official channels. Report a financial loss to your bank and 1930 promptly.',
          ],
        },
        fake_helpline: {
          helpline: '1930',
          portal: 'https://cybercrime.gov.in',
          steps: [
            'Use contact details inside your bank’s official app, on your card or passbook, or on the bank’s verified website. Do not trust search ads or caller-supplied numbers.',
            'If money was taken or credentials were exposed, contact the bank through an official channel and report the cyber fraud to 1930.',
          ],
        },
      };

      const selected = protocols[category] ?? protocols.unauthorized_upi;
      return {status: 'ok', category, ...selected};
    },
  },
];

export function getGeminiToolDeclarations() {
  return SERVER_TOOLS.map((t) => ({
    type: 'function' as const,
    name: t.name,
    description: t.description,
    parameters: t.parameters,
  }));
}

export function getOpenAiToolDeclarations() {
  return SERVER_TOOLS.map((t) => ({
    type: 'function' as const,
    function: {
      name: t.name,
      description: t.description,
      parameters: t.parameters,
    },
  }));
}

export function listToolCatalog() {
  return SERVER_TOOLS.map((t) => ({
    name: t.name,
    description: t.description,
    parameters: t.parameters,
    timeoutMs: t.timeoutMs,
  }));
}

export async function executeServerTool(
  name: string,
  rawArgs: Record<string, unknown>,
  maxRetries = 1,
): Promise<ToolCallTrace> {
  const start = performance.now();
  const tool = SERVER_TOOLS.find((t) => t.name === name);
  if (!tool) {
    return {
      name,
      args: rawArgs,
      result: JSON.stringify({error: `Unknown tool: ${name}`}),
      durationMs: Math.round(performance.now() - start),
      status: 'error',
    };
  }

  for (const reqKey of tool.parameters.required) {
    const val = rawArgs?.[reqKey];
    if (val === undefined || val === null || String(val).trim() === '') {
      return {
        name,
        args: rawArgs,
        result: JSON.stringify({error: `Missing required argument "${reqKey}".`}),
        durationMs: Math.round(performance.now() - start),
        status: 'error',
      };
    }
  }

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const output = await Promise.race([
        tool.handler(rawArgs),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('TOOL_TIMEOUT')), tool.timeoutMs);
        }),
      ]);
      if (timer) clearTimeout(timer);
      return {
        name,
        args: rawArgs,
        result: JSON.stringify(output),
        durationMs: Math.round(performance.now() - start),
        status: 'ok',
      };
    } catch (err) {
      if (timer) clearTimeout(timer);
      const msg = err instanceof Error ? err.message : String(err);
      if (msg === 'TOOL_TIMEOUT') {
        return {
          name,
          args: rawArgs,
          result: JSON.stringify({error: `Tool "${name}" timed out after ${tool.timeoutMs} ms.`}),
          durationMs: Math.round(performance.now() - start),
          status: 'timeout',
        };
      }
      if (attempt < maxRetries) continue;
      return {
        name,
        args: rawArgs,
        result: JSON.stringify({error: msg}),
        durationMs: Math.round(performance.now() - start),
        status: 'error',
      };
    }
  }

  return {
    name,
    args: rawArgs,
    result: JSON.stringify({error: 'Tool execution failed'}),
    durationMs: Math.round(performance.now() - start),
    status: 'error',
  };
}
