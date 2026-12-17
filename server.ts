import 'dotenv/config';
import express from 'express';
import type {Request, Response} from 'express';
import path from 'node:path';
import {createApiApp} from './server/apiApp';

const isProduction = process.env.NODE_ENV === 'production';
const rawPort = Number(process.env.PORT || 3000);
const port = !isProduction && rawPort === 8080 ? 3000 : rawPort;

async function startServer() {
  const app = createApiApp();

  if (!isProduction) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        host: '0.0.0.0',
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : undefined,
        ws: process.env.DISABLE_HMR === 'true' ? false : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'), (err) => {
        if (err) res.status(404).send('Build output not found. Run npm run build first.');
      });
    });
  }

  await new Promise<void>((resolve, reject) => {
    const server = app.listen(port, '0.0.0.0', () => {
      console.log(`SurakshaVoice development server listening on http://0.0.0.0:${port}`);
      resolve();
    });
    server.on('error', reject);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SurakshaVoice server:', err);
  process.exitCode = 1;
});
