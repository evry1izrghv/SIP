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
      'Retrieve deterministic India-specific fraud response guidance (1930 helpline, NCRP portal, RBI zero liability, or digital arrest verification).',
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
          ],
        },
      },
      required: ['category'],
    },
    timeoutMs: 1500,
    handler: async (args) => {
      const category = typeof args.category === 'string' ? args.category : 'unauthorized_upi';
      const protocols: Record<string, {helpline: string; portal: string; steps: string[]}> = {
        unauthorized_upi: {
          helpline: '1930',
          portal: 'https://cybercrime.gov.in',
          steps: [
            'Call 1930 within the first 60 minutes with the 12-digit UTR number.',
            'Report immediately to your bank fraud desk to initiate a freeze/lien request.',
            'File the formal NCRP report on cybercrime.gov.in.',
          ],
        },
        otp_pin_phishing: {
          helpline: '1930',
          portal: 'https://cybercrime.gov.in',
          steps: [
            'Disable UPI/cards immediately inside your official banking app.',
            'Never share any fresh OTP or reset PIN on phone calls.',
            'Report the transaction on 1930 and cybercrime.gov.in.',
          ],
        },
        remote_access_scam: {
          helpline: '1930',
          portal: 'https://cybercrime.gov.in',
          steps: [
            'Disconnect internet/Wi-Fi and uninstall remote-access apps like AnyDesk or TeamViewer immediately.',
            'Report any unauthorized debit to 1930 and your bank using another safe phone.',
          ],
        },
        qr_collect_scam: {
          helpline: '1930',
          portal: 'https://cybercrime.gov.in',
          steps: [
            'Remember UPI PIN is only for sending money, never for receiving refunds.',
            'Decline pending collect requests and report any lost amount on 1930.',
          ],
        },
        digital_arrest: {
          helpline: '1930',
          portal: 'https://cybercrime.gov.in',
          steps: [
            'Indian police, CBI, ED, or TRAI never conduct digital arrests over video calls or ask for money.',
            'Disconnect the video call immediately and report the caller number on 1930 or Sanchar Saathi Chakshu.',
          ],
        },
        fake_helpline: {
          helpline: '1930',
          portal: 'https://cybercrime.gov.in',
          steps: [
            'Only use verified customer care numbers from your bank card back or RBI official site.',
            'Stop communicating with the search-engine number and dial 1930 immediately.',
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
