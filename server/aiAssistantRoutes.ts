import type { Express } from 'express';
import { GoogleGenAI } from '@google/genai';
import { createRateLimiter } from './rateLimiter.ts';
import { applyAiGovernanceRules, normalizeAiLanguage } from './aiGovernance.ts';

export const SOVEREIGN_GEMINI_MODEL = 'gemini-4-hydrogen';

export interface AiAssistantRouteDeps {
  aiClient?: GoogleGenAI | null;
}

export function registerAiAssistantRoutes(
  app: Express,
  deps: AiAssistantRouteDeps = {}
): void {
  app.post('/api/ai-assistant', createRateLimiter('aiAssistant'), async (req, res) => {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const rawPrompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
      if (!rawPrompt) {
        return res.status(400).json({
          success: false,
          error: 'PROMPT_REQUIRED',
          message: 'Prompt is required.',
        });
      }

      if (rawPrompt.length > 4000) {
        return res.status(400).json({
          success: false,
          error: 'PROMPT_TOO_LONG',
          message: 'Prompt exceeds maximum allowed length (4000 characters).',
        });
      }

      const resolvedLang = normalizeAiLanguage(body.language ?? body.lang ?? 'ar');
      const rawContext = body.contextSector ?? body.context;
      const resolvedContext =
        typeof rawContext === 'string' && rawContext.trim().length > 0
          ? rawContext.trim().slice(0, 200)
          : '';

      const govCheck = applyAiGovernanceRules(rawPrompt, resolvedLang);
      if (!govCheck.isCompliant) {
        return res.json({
          success: true,
          response: govCheck.blockedReason,
          text: govCheck.blockedReason,
          blockedByGovernance: true,
          language: govCheck.language,
          mode: 'GOVERNANCE_BLOCKED',
        });
      }

      const ai = deps.aiClient ?? null;
      if (!ai) {
        return res.status(503).json({
          success: false,
          error: 'AI_NOT_CONFIGURED',
          message: 'GEMINI_API_KEY is not configured on the server.',
        });
      }

      const contents = resolvedContext
        ? `Context Sector: ${resolvedContext}\n\nUser Question: ${govCheck.sanitizedPrompt}`
        : govCheck.sanitizedPrompt;

      const result = await ai.models.generateContent({
        model: SOVEREIGN_GEMINI_MODEL,
        contents,
        config: govCheck.systemPromptPolicy
          ? { systemInstruction: govCheck.systemPromptPolicy }
          : undefined,
      });

      const replyText = (result.text || '').trim();
      if (!replyText) {
        return res.status(502).json({
          success: false,
          error: 'AI_EMPTY_RESPONSE',
          message: 'Gemini model returned an empty response.',
        });
      }

      return res.json({
        success: true,
        response: replyText,
        text: replyText,
        blockedByGovernance: false,
        language: govCheck.language,
        model: SOVEREIGN_GEMINI_MODEL,
        mode: 'LIVE_GEMINI',
      });
    } catch (err: unknown) {
      console.error('AI Assistant API Error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Internal server error in AI Assistant';
      return res.status(502).json({
        success: false,
        error: 'AI_UPSTREAM_ERROR',
        message: errorMessage,
      });
    }
  });
}
