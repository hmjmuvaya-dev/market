import express from 'express';
import dotenv from 'dotenv';
import path from 'node:path';
import { requireAuth, type AuthRequest } from './server/middleware/auth.ts';
import { runPythonAnalytics, RunAnalyticsSchema } from './server/analytics/runner.ts';
import { ZodError } from 'zod';
import {
  generateStrategicFramework,
  GenerateFrameworkInputSchema,
  transformFrameworkSection,
  TransformSectionInputSchema,
  runMarketingConsultantChat,
  ConsultantChatInputSchema,
  runPhaseIntelligence,
  PhaseIntelligenceInputSchema,
  formatZodValidationError,
} from './server/ai/orchestrator.ts';

dotenv.config();

function extractReadableErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ZodError) {
    return formatZodValidationError(error);
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'MarketingOS' });
  });

  app.post('/api/analytics/run', requireAuth, async (req: AuthRequest, res) => {
    try {
      const parsed = RunAnalyticsSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Parameter simulasi tidak valid.',
          details: parsed.error.flatten(),
        });
        return;
      }

      const result = await runPythonAnalytics(parsed.data);
      res.json({
        ok: true,
        executedBy: req.user?.email ?? req.user?.uid,
        result,
      });
    } catch (error) {
      console.error('Analytics route error:', error);
      res.status(500).json({
        error: extractReadableErrorMessage(error, 'Gagal menjalankan kalkulasi Python.'),
      });
    }
  });

  app.post('/api/ai/generate-framework', requireAuth, async (req: AuthRequest, res) => {
    try {
      const parsed = GenerateFrameworkInputSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Input konteks AI tidak valid.',
          details: parsed.error.flatten(),
        });
        return;
      }

      const output = await generateStrategicFramework(parsed.data);
      res.json({
        ok: true,
        generatedBy: req.user?.email ?? req.user?.uid,
        ...output,
      });
    } catch (error) {
      const message = extractReadableErrorMessage(error, 'Gagal menghasilkan kerangka strategis AI.');
      console.error('AI orchestration route error:', message);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/ai/transform-section', requireAuth, async (req: AuthRequest, res) => {
    try {
      const parsed = TransformSectionInputSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Permintaan modifikasi bagian AI tidak valid.',
          details: parsed.error.flatten(),
        });
        return;
      }
      const output = await transformFrameworkSection(parsed.data);
      res.json({
        ok: true,
        ...output,
      });
    } catch (error) {
      const message = extractReadableErrorMessage(error, 'Gagal memperbarui bagian framework AI.');
      console.error('AI section transform error:', message);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/ai/chat', requireAuth, async (req: AuthRequest, res) => {
    try {
      const parsed = ConsultantChatInputSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Pertanyaan AI Consultant tidak valid.',
          details: parsed.error.flatten(),
        });
        return;
      }
      const output = await runMarketingConsultantChat(parsed.data);
      res.json({
        ok: true,
        ...output,
      });
    } catch (error) {
      const message = extractReadableErrorMessage(error, 'Gagal menghubungi AI Marketing Consultant.');
      console.error('AI consultant chat error:', message);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/ai/phase-intelligence', requireAuth, async (req: AuthRequest, res) => {
    try {
      const parsed = PhaseIntelligenceInputSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Payload intelijen strategis Fase 5–7 tidak valid.',
          details: parsed.error.flatten(),
        });
        return;
      }
      const output = await runPhaseIntelligence(parsed.data);
      res.json({
        ok: true,
        generatedBy: req.user?.email ?? req.user?.uid,
        ...output,
      });
    } catch (error) {
      const message = extractReadableErrorMessage(error, 'Gagal menjalankan intelijen strategis Fase 5–7.');
      console.error('Phase 5-7 AI route error:', message);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MarketingOS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
