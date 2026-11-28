import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { buildPortfolioSystemInstruction, validateChatMessages } from './src/utils/chatLogic.ts';
import { createSlidingWindowRateLimiter } from './src/utils/rateLimiter.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MODEL_ID = 'gemini-4-hydrogen';
const UPSTREAM_TIMEOUT_MS = 28_000;
const MAX_RETRY_ATTEMPTS = 2;

const chatRateLimiter = createSlidingWindowRateLimiter({
  windowMs: 60_000,
  maxRequests: 16,
});

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isAllowedOrigin(req: express.Request): boolean {
  const origin = req.get('origin');
  if (!origin) return true;

  try {
    const parsedOrigin = new URL(origin);
    const forwardedHost = req.get('x-forwarded-host') || req.get('host') || '';
    const allowedHosts = new Set<string>(
      forwardedHost
        .split(',')
        .map((h) => h.trim())
        .filter(Boolean),
    );

    const appUrl = process.env.APP_URL?.trim();
    if (appUrl && appUrl !== 'MY_APP_URL') {
      try {
        allowedHosts.add(new URL(appUrl).host);
      } catch {
        // Ignore invalid APP_URL
      }
    }

    return allowedHosts.has(parsedOrigin.host);
  } catch {
    return false;
  }
}

function extractErrorStatus(err: unknown): number | undefined {
  if (err && typeof err === 'object' && 'status' in err) {
    const status = (err as { status?: unknown }).status;
    if (typeof status === 'number') return status;
  }
  return undefined;
}

function isTransientUpstreamError(err: unknown): boolean {
  const status = extractErrorStatus(err);
  if (status === 429 || status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    msg.includes('unavailable') ||
    msg.includes('overloaded') ||
    msg.includes('econnreset') ||
    msg.includes('etimedout') ||
    msg.includes('fetch failed') ||
    msg.includes('resource_exhausted')
  );
}

function formatUpstreamError(err: unknown): { status: number; message: string } {
  const numericStatus = extractErrorStatus(err);
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (
    numericStatus === 429 ||
    lower.includes('429') ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota')
  ) {
    return {
      status: 429,
      message: 'Assistant quota limit reached briefly. Please try again in a moment.',
    };
  }
  if (numericStatus === 504 || lower.includes('timeout') || lower.includes('aborted')) {
    return {
      status: 504,
      message: 'The assistant took too long to respond. Please retry your question.',
    };
  }
  if (
    numericStatus === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('api key not valid')
  ) {
    return {
      status: 503,
      message: 'Assistant credentials are unavailable. Verify GEMINI_API_KEY in your environment configuration.',
    };
  }
  if (numericStatus === 404 || lower.includes('not_found')) {
    return {
      status: 502,
      message: 'Configured Gemini model was not found or is temporarily unavailable.',
    };
  }
  if (
    numericStatus === 503 ||
    lower.includes('unavailable') ||
    lower.includes('overloaded')
  ) {
    return {
      status: 503,
      message: 'The Gemini model is temporarily busy. Please retry in a few seconds.',
    };
  }
  if (numericStatus === 400 || lower.includes('invalid_argument')) {
    return {
      status: 400,
      message: 'Your request could not be processed. Please clear the chat and try again.',
    };
  }

  return {
    status: 502,
    message: 'Unable to reach the portfolio assistant right now. Please retry shortly.',
  };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '48kb' }));

  app.options('/api/chat', (req, res) => {
    if (!isAllowedOrigin(req)) {
      res.status(403).end();
      return;
    }
    const origin = req.get('origin');
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.status(204).end();
  });

  app.post('/api/chat', async (req, res) => {
    if (!isAllowedOrigin(req)) {
      res.status(403).json({ error: 'Cross-origin chat requests are not permitted.' });
      return;
    }

    const origin = req.get('origin');
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    }

    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const rateDecision = chatRateLimiter.check(clientIp);
    if (!rateDecision.allowed) {
      res.setHeader('Retry-After', String(rateDecision.retryAfterSeconds));
      res.status(429).json({
        error: `Too many requests in a short window. Please wait ${rateDecision.retryAfterSeconds}s before trying again.`,
      });
      return;
    }

    const validation = validateChatMessages(req.body?.messages);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured. Add GEMINI_API_KEY to your local .env file or your hosting environment variables.',
      });
      return;
    }

    let clientDisconnected = false;
    let timedOut = false;

    const timeoutHandle = setTimeout(() => {
      timedOut = true;
      if (!res.headersSent) {
        res.status(504).json({
          error: 'Assistant response timed out. Please retry your question.',
        });
      } else if (!res.writableEnded) {
        res.write(
          `data: ${JSON.stringify({
            error: 'Assistant response timed out. Please retry your question.',
          })}\n\n`,
        );
        res.end();
      }
    }, UPSTREAM_TIMEOUT_MS);

    res.on('close', () => {
      if (!res.writableEnded) {
        clientDisconnected = true;
        clearTimeout(timeoutHandle);
      }
    });

    try {
      const chat = ai.chats.create({
        model: MODEL_ID,
        history: validation.data.history.map((msg) => ({
          role: msg.role,
          parts: [{ text: msg.text }],
        })),
        config: {
          systemInstruction: buildPortfolioSystemInstruction(),
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      let stream: Awaited<ReturnType<typeof chat.sendMessageStream>> | null = null;
      let lastAttemptError: unknown = null;

      for (let attempt = 0; attempt <= MAX_RETRY_ATTEMPTS; attempt++) {
        if (clientDisconnected || timedOut) return;
        try {
          stream = await chat.sendMessageStream({
            message: validation.data.latestUserMessage,
          });
          lastAttemptError = null;
          break;
        } catch (attemptErr) {
          lastAttemptError = attemptErr;
          if (attempt < MAX_RETRY_ATTEMPTS && isTransientUpstreamError(attemptErr)) {
            await delay(400 * Math.pow(2, attempt));
            continue;
          }
          throw attemptErr;
        }
      }

      if (!stream) {
        throw lastAttemptError ?? new Error('Stream initialization failed.');
      }

      if (clientDisconnected || timedOut || res.writableEnded) {
        clearTimeout(timeoutHandle);
        return;
      }

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.flushHeaders?.();

      for await (const chunk of stream) {
        if (clientDisconnected || timedOut || res.writableEnded) break;
        if (chunk.text) {
          res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
        }
      }

      clearTimeout(timeoutHandle);
      if (!clientDisconnected && !timedOut && !res.writableEnded) {
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
      }
    } catch (err) {
      clearTimeout(timeoutHandle);
      if (clientDisconnected || timedOut) return;

      const numericStatus = extractErrorStatus(err);
      const rawMessage = err instanceof Error ? err.message : String(err);
      console.error('[api/chat] upstream error:', numericStatus ?? 'unknown', rawMessage);

      const mapped = formatUpstreamError(err);
      if (!res.headersSent) {
        res.status(mapped.status).json({ error: mapped.message });
      } else if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify({ error: mapped.message })}\n\n`);
        res.end();
      }
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
