import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleChatProxyRequest } from '../server/aiProxy';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  await handleChatProxyRequest(req, res, {
    apiKey: process.env.OPENROUTER_API_KEY || process.env.VITE_OPENROUTER_API_KEY,
    model: process.env.OPENROUTER_MODEL || process.env.VITE_OPENROUTER_MODEL,
    allowedOrigins: process.env.ALLOWED_ORIGINS,
    vercelUrl: process.env.VERCEL_URL,
    vercelProductionUrl: process.env.VERCEL_PROJECT_PRODUCTION_URL,
  });
}
