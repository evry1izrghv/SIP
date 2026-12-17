import type {Request, Response} from 'express';
import {createVercelHandler} from '../server/vercelHandler';

// Keep a catch-all for tools, media, and other API routes. Chat and health also
// have explicit function files so Vercel does not need to resolve them through
// a dynamic catch-all route.
const handler = createVercelHandler();

export default function apiCatchAll(req: Request, res: Response): void {
  handler(req, res);
}
