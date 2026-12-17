import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Bot, Loader2, Send, Sparkles, X } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../lib/i18n';
import { isRTL } from '../lib/i18n/translator';
import { getBundle3cKnowledge } from '../lib/i18n/bundles/bundle3c';
import { apiAdapter } from '../services/apiAdapter';
import {
  NOOR_ALAMANI_ASSISTANT_GUIDE,
  NOOR_ASSISTANT_KNOWLEDGE_BASE,
  findMatchingFaqAnswer,
  getLocalizedVisionFaq,
} from '../data/assistantKnowledge';
import {
  AssistantKnowledgeAccordion,
  UnifiedQAItem,
} from './knowledge/AssistantKnowledgeAccordion';

interface AIAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  initialPrompt?: string;
}

export const AIAssistantDrawer: React.FC<AIAssistantDrawerProps> = ({
  isOpen,
  onClose,
  lang,
  initialPrompt = '',
}) => {
  const rtl = isRTL(lang);
  const t = translations[lang];
  const k = useMemo(() => getBundle3cKnowledge(lang), [lang]);

  const [prompt, setPrompt] = useState(initialPrompt);
  const [loading, setLoading] = useState(false);
  const [isAccordionOpen, setIsAccordionOpen] = useState<boolean>(true);
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>('qa-01');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'sovereign' | 'faq'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>(() => [
    { role: 'assistant', text: getBundle3cKnowledge(lang).aiWelcomeMsg },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!hasInteracted) {
      setMessages([{ role: 'assistant', text: k.aiWelcomeMsg }]);
    }
  }, [hasInteracted, k.aiWelcomeMsg]);

  useEffect(() => {
    if (isOpen && initialPrompt) {
      setPrompt(initialPrompt);
    }
  }, [isOpen, initialPrompt]);

  const knowledgeItems = useMemo<UnifiedQAItem[]>(() => {
    const guideItems: UnifiedQAItem[] = NOOR_ALAMANI_ASSISTANT_GUIDE.map((g) => ({
      id: g.id,
      question: g.question,
      answer: g.answer,
      category: 'sovereign',
      categoryLabel: k.aiCatSovereignLabel,
    }));

    const visionFaq = getLocalizedVisionFaq(lang);
    const faqItems: UnifiedQAItem[] = [
      {
        id: visionFaq.id,
        question: visionFaq.question,
        answer: visionFaq.answer,
        category: 'faq',
        categoryLabel: k.aiCatFaqLabel,
        keywords: visionFaq.keywords,
      },
      ...NOOR_ASSISTANT_KNOWLEDGE_BASE.filter((f) => f.id !== 'faq-sovereign-identity').map((f) => ({
        id: f.id,
        question: f.question,
        answer: f.answer,
        category: 'faq' as const,
        categoryLabel: k.aiCatFaqLabel,
        keywords: f.keywords,
      })),
    ];

    return [...guideItems, ...faqItems];
  }, [k.aiCatFaqLabel, k.aiCatSovereignLabel, lang]);

  const filteredKnowledge = useMemo(() => {
    return knowledgeItems.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      if (!matchesCategory) return false;
      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase().trim();
      const matchInQuestion = item.question.toLowerCase().includes(q);
      const matchInAnswer = item.answer.toLowerCase().includes(q);
      const matchInKeywords = item.keywords?.some((kw) => kw.toLowerCase().includes(q));
      return matchInQuestion || matchInAnswer || matchInKeywords;
    });
  }, [knowledgeItems, activeCategory, searchQuery]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 150);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(timer);
    };
  }, [isOpen, onClose]);

  const handleSendPrompt = useCallback(
    async (textToSend?: string) => {
      const finalPrompt = textToSend || prompt;
      if (!finalPrompt.trim() || loading) return;

      setHasInteracted(true);
      const userMsg = { role: 'user' as const, text: finalPrompt };
      setMessages((prev) => [...prev, userMsg]);
      setPrompt('');
      setLoading(true);

      try {
        const matchedAnswer = findMatchingFaqAnswer(finalPrompt, lang);
        if (matchedAnswer) {
          setMessages((prev) => [...prev, { role: 'assistant', text: matchedAnswer }]);
          setLoading(false);
          return;
        }

        const result = await apiAdapter.queryAiAssistant({
          prompt: finalPrompt,
          language: lang,
        });

        if (!result.success) {
          setMessages((prev) => [
            ...prev,
            { role: 'assistant', text: k.aiFallbackError },
          ]);
          return;
        }

        const reply = result.response || result.text || k.aiFallbackEmpty;
        setMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
      } catch (err) {
        console.error('Error in Noor Al-Amani Module:', err);
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', text: k.aiFallbackError },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [prompt, loading, lang, k.aiFallbackEmpty, k.aiFallbackError]
  );

  const toggleAccordion = useCallback((e?: React.SyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsAccordionOpen((prev) => !prev);
  }, []);

  const handleToggleFaqItem = useCallback((id: string) => {
    setExpandedFaqId((prev) => (prev === id ? null : id));
  }, []);

  const handleCopyAnswer = useCallback((id: string, text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  }, []);

  const handleAskFromAccordion = useCallback(
    (question: string) => {
      void handleSendPrompt(question);
      setIsAccordionOpen(false);
    },
    [handleSendPrompt]
  );

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
  }, []);

  if (!isOpen) return null;

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 bg-slate-900/45 dark:bg-slate-950/80 backdrop-blur-sm flex justify-end z-[100000] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-drawer-title"
      aria-describedby="ai-drawer-desc"
    >
      <div className="absolute inset-0 cursor-pointer" onClick={onClose} aria-hidden="true" />

      <div
        id="AIAssistantDrawer-container"
        className="relative w-full max-w-md sm:max-w-lg bg-white dark:bg-slate-900 border-s border-stone-200 dark:border-slate-800 h-[100dvh] flex flex-col shadow-2xl z-10 overflow-hidden"
      >
        {/* Header */}
        <div className="p-3.5 sm:p-4 border-b border-stone-200 dark:border-slate-800 flex items-center justify-between bg-[#FAF8F4] dark:bg-slate-950 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white shadow-md shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 id="ai-drawer-title" className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>{t.aiModalTitle}</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              </h3>
              <p id="ai-drawer-desc" className="text-[10px] text-emerald-700 dark:text-emerald-400 font-mono">
                {k.aiHeaderSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={k.aiCloseAria}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-stone-200/70 dark:hover:bg-slate-800/80 active:scale-95 transition touch-manipulation cursor-pointer select-none"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Accordion Knowledge Base */}
        <AssistantKnowledgeAccordion
          k={k}
          isAccordionOpen={isAccordionOpen}
          expandedFaqId={expandedFaqId}
          searchQuery={searchQuery}
          activeCategory={activeCategory}
          copiedId={copiedId}
          totalCount={knowledgeItems.length}
          filteredKnowledge={filteredKnowledge}
          onToggleAccordion={toggleAccordion}
          onSearchChange={setSearchQuery}
          onClearSearch={handleClearSearch}
          onCategoryChange={setActiveCategory}
          onToggleFaqItem={handleToggleFaqItem}
          onCopyAnswer={handleCopyAnswer}
          onAskInChat={handleAskFromAccordion}
        />

        {/* Live Chat Messages Area */}
        <div className="flex-1 p-3.5 sm:p-4 overflow-y-auto space-y-3.5 text-xs focus:outline-none overscroll-contain bg-[#FAF8F4]/50 dark:bg-transparent">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[88%] sm:max-w-[82%] rounded-2xl p-3.5 leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-medium rounded-ee-none shadow-md'
                    : 'bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 border border-stone-200 dark:border-slate-800/90 rounded-es-none shadow-sm dark:shadow whitespace-pre-line'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 p-3 rounded-2xl border border-stone-200 dark:border-slate-800 flex items-center gap-2 text-xs shadow-sm">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-600 dark:text-emerald-400" />
                <span>{t.aiThinking}</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Footer */}
        <div className="p-3 border-t border-stone-200 dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950 shrink-0">
          <div className="relative flex items-center">
            <input
              ref={inputRef}
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void handleSendPrompt()}
              placeholder={t.aiPromptPlaceholder}
              aria-label={t.aiPromptPlaceholder}
              className="w-full bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-800 rounded-xl ps-4 pe-12 py-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-500/80 min-h-[46px] touch-manipulation"
            />
            <button
              type="button"
              onClick={() => void handleSendPrompt()}
              disabled={loading || !prompt.trim()}
              aria-label={k.aiSendAria}
              className="absolute end-1.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] active:scale-95 disabled:opacity-40 text-white font-bold transition cursor-pointer touch-manipulation"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
