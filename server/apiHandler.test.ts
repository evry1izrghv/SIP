import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import test from 'node:test';
import type {Request, Response} from 'express';
import handler from '../api/[...path].ts';
import chatHandler from '../api/chat';
import chatStreamHandler from '../api/chat/stream';
import healthHandler from '../api/health';

test('Vercel catch-all handles /api routes whether or not the platform retains the prefix', async () => {
  const server = createServer((req, res) => {
    handler(req as Request, res as Response);
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  try {
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const baseUrl = `http://127.0.0.1:${address.port}`;

    for (const path of ['/api/tools', '/tools']) {
      const response = await fetch(`${baseUrl}${path}`);
      assert.equal(response.status, 200, path);
      assert.match(response.headers.get('content-type') || '', /application\/json/);
      assert.equal(response.headers.get('cache-control'), 'no-store');
      assert.ok(Array.isArray((await response.json() as {tools?: unknown}).tools));
    }
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test('explicit Vercel health and chat functions route requests into the Express API', async () => {
  const previousGeminiKey = process.env.GEMINI_API_KEY;
  const previousOpenAiKey = process.env.OPENAI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  delete process.env.OPENAI_API_KEY;

  const server = createServer((req, res) => {
    const path = (req.url || '').split('?', 1)[0];
    const selectedHandler =
      path === '/api/health'
        ? healthHandler
        : path === '/api/chat/stream'
          ? chatStreamHandler
          : chatHandler;
    selectedHandler(req as Request, res as Response);
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  try {
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const baseUrl = `http://127.0.0.1:${address.port}`;
    const health = await fetch(`${baseUrl}/api/health`);
    assert.equal(health.status, 200);
    assert.equal((await health.json() as {ok?: boolean}).ok, true);

    for (const path of ['/api/chat', '/api/chat/stream']) {
      const response = await fetch(`${baseUrl}${path}`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({message: 'Hello', llmProvider: 'gemini-flash-lite'}),
      });
      assert.equal(response.status, 503, path);
      assert.equal((await response.json() as {code?: string}).code, 'MISSING_API_KEY');
    }
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    if (previousGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousGeminiKey;
    if (previousOpenAiKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = previousOpenAiKey;
  }
});

test('chat endpoints return actionable server-key errors before starting a stream', async () => {
  const previousGeminiKey = process.env.GEMINI_API_KEY;
  const previousOpenAiKey = process.env.OPENAI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  delete process.env.OPENAI_API_KEY;

  const server = createServer((req, res) => {
    handler(req as Request, res as Response);
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  try {
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const baseUrl = `http://127.0.0.1:${address.port}`;

    for (const [llmProvider, keyName] of [
      ['gemini-flash-lite', 'GEMINI_API_KEY'],
      ['openai-gpt4o-mini', 'OPENAI_API_KEY'],
    ] as const) {
      const response = await fetch(`${baseUrl}/api/chat/stream`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({message: 'Hello', llmProvider}),
      });
      assert.equal(response.status, 503);
      assert.match(response.headers.get('content-type') || '', /application\/json/);
      const payload = await response.json() as {error?: string; code?: string};
      assert.equal(payload.code, 'MISSING_API_KEY');
      assert.ok(payload.error?.includes(keyName));
    }
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    if (previousGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousGeminiKey;
    if (previousOpenAiKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = previousOpenAiKey;
  }
});
