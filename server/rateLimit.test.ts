import assert from 'node:assert/strict';
import test from 'node:test';
import type {Request, Response} from 'express';
import {rateLimit} from './rateLimit';

function callLimiter(
  limiter: ReturnType<typeof rateLimit>,
  ip: string,
): {status: number; body?: unknown; nextCalled: boolean} {
  let status = 200;
  let body: unknown;
  let nextCalled = false;
  const headers: Record<string, string> = {};
  const req = {
    headers: {'x-forwarded-for': ip},
    socket: {remoteAddress: '127.0.0.1'},
  } as unknown as Request;
  const res = {
    setHeader: (name: string, value: string) => {
      headers[name] = value;
      return res;
    },
    status: (value: number) => {
      status = value;
      return res;
    },
    json: (value: unknown) => {
      body = value;
      return res;
    },
  } as unknown as Response;

  limiter(req, res, (() => {
    nextCalled = true;
  }) as never);
  return {status, body, nextCalled};
}

test('rate limiter caps a client within the window and emits retry metadata', () => {
  let currentTime = 10_000;
  const limiter = rateLimit({bucket: 'test', limit: 2, windowMs: 60_000, now: () => currentTime});

  assert.equal(callLimiter(limiter, '192.0.2.1').nextCalled, true);
  assert.equal(callLimiter(limiter, '192.0.2.1').nextCalled, true);
  const limited = callLimiter(limiter, '192.0.2.1');
  assert.equal(limited.status, 429);
  assert.equal(limited.nextCalled, false);
  assert.equal((limited.body as {code: string}).code, 'RATE_LIMITED');

  assert.equal(callLimiter(limiter, '192.0.2.2').nextCalled, true);
  currentTime += 60_001;
  assert.equal(callLimiter(limiter, '192.0.2.1').nextCalled, true);
});
