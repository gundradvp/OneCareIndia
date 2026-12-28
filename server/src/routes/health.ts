import { Router } from 'express';
import { isSupabaseConfigured } from '../config/env.js';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.json({
    success: true,
    data: {
      service: 'onecare-india-api',
      status: 'ok',
      supabaseConnected: isSupabaseConfigured,
      timestamp: new Date().toISOString(),
    },
  });
});
