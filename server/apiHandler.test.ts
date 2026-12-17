import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import test from 'node:test';
import type {Request, Response} from 'express';
import handler from '../api/[...path].ts';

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
