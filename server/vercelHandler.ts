import type {Request, Response} from 'express';
import {createApiApp} from './apiApp';

/** Build one Express-backed handler for a Vercel function. Explicit paths avoid relying on catch-all routing for critical endpoints. */
export function createVercelHandler(forcedPath?: string) {
  const apiApp = createApiApp();

  return function handler(req: Request, res: Response): void {
    res.setHeader('Cache-Control', 'no-store');
    const originalUrl = req.url || '/';

    if (forcedPath) {
      const queryStart = originalUrl.indexOf('?');
      const search = queryStart >= 0 ? originalUrl.slice(queryStart) : '';
      req.url = `${forcedPath}${search}`;
    } else {
      const queryStart = originalUrl.indexOf('?');
      const pathname = queryStart >= 0 ? originalUrl.slice(0, queryStart) : originalUrl;
      const search = queryStart >= 0 ? originalUrl.slice(queryStart) : '';
      const apiPath =
        pathname === '/api' || pathname === '/api/'
          ? '/api/'
          : pathname.startsWith('/api/')
            ? pathname
            : `/api${pathname.startsWith('/') ? '' : '/'}${pathname}`;
      req.url = `${apiPath}${search}`;
    }

    apiApp(req, res);
  };
}
