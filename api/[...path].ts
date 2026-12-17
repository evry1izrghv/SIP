import type {Request, Response} from 'express';
import {createApiApp} from '../server/apiApp';

// Vercel invokes this catch-all function for every /api/* route. The same Express
// app powers local development so API behavior stays consistent across both.
const apiApp = createApiApp();

export default function handler(req: Request, res: Response): void {
  res.setHeader('Cache-Control', 'no-store');
  const originalUrl = req.url || '/';
  const pathname = originalUrl.split('?', 1)[0];
  if (pathname === '/api') {
    req.url = `/api/${originalUrl.slice(pathname.length).replace(/^\?/, '?')}`;
  } else if (!pathname.startsWith('/api/')) {
    req.url = `/api${originalUrl.startsWith('/') ? '' : '/'}${originalUrl}`;
  }
  apiApp(req, res);
}
