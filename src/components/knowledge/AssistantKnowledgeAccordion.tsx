import React from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  MessageSquare,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { Bundle3cKnowledgeSchema } from '../../lib/i18n/bundles/bundle3c/knowledgeTypes';

export interface UnifiedQAItem {
  id: string;
  question: string;
  answer: string;
  category: 'sovereign' | 'faq';
  categoryLabel: string;
  keywords?: string[];
}

interface AssistantKnowledgeAccordionProps {
  k: Bundle3cKnowledgeSchema;
  isAccordionOpen: boolean;
  expandedFaqId: string | null;
  searchQuery: string;
  activeCategory: 'all' | 'sovereign' | 'faq';
  copiedId: string | null;
  totalCount: number;
  filteredKnowledge: UnifiedQAItem[];
  onToggleAccordion: (e?: React.SyntheticEvent) => void;
  onSearchChange: (val: string) => void;
  onClearSearch: () => void;
  onCategoryChange: (cat: 'all' | 'sovereign' | 'faq') => void;
  onToggleFaqItem: (id: string) => void;
  onCopyAnswer: (id: string, text: string) => void;
  onAskInChat: (question: string) => void;
}

export const AssistantKnowledgeAccordion: React.FC<AssistantKnowledgeAccordionProps> = React.memo(
  ({
    k,
    isAccordionOpen,
    expandedFaqId,
    searchQuery,
    activeCategory,
    copiedId,
    totalCount,
    filteredKnowledge,
    onToggleAccordion,
    onSearchChange,
    onClearSearch,
    onCategoryChange,
    onToggleFaqItem,
    onCopyAnswer,
    onAskInChat,
  }) => {
    return (
      <div className="bg-[#FAF8F4] dark:bg-slate-950/90 border-b border-stone-200 dark:border-slate-800/90 shrink-0">
        {/* Header Bar Toggle */}
        <button
          type="button"
          onClick={onToggleAccordion}
          aria-expanded={isAccordionOpen}
          aria-controls="assistant-guide-accordion-content"
          className="w-full px-4 py-3 min-h-[48px] flex items-center justify-between gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:text-amber-700 dark:hover:text-amber-300 active:text-amber-700 dark:active:text-amber-300 bg-[#FAF8F4] dark:bg-slate-950/90 hover:bg-[#F4EFE6] dark:hover:bg-slate-900/90 transition-colors duration-150 select-none cursor-pointer touch-manipulation active:bg-stone-200 dark:active:bg-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
        >
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="truncate">{k.aiKbHeading}</span>
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 shrink-0">
              {filteredKnowledge.length}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0 text-slate-500 dark:text-slate-400">
            <span className="text-[10px] hidden sm:inline text-slate-500 dark:text-slate-500 font-normal">
              {isAccordionOpen ? k.aiKbCollapse : k.aiKbExpand}
            </span>
            {isAccordionOpen ? (
              <ChevronUp className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 transition-transform duration-200" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform duration-200" />
            )}
          </div>
        </button>

        {/* Accordion Expandable Content Panel */}
        <div
          id="assistant-guide-accordion-content"
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
            isAccordionOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="p-3 pt-2 border-t border-stone-200 dark:border-slate-800/80 bg-[#F4EFE6]/70 dark:bg-slate-900/60 space-y-2.5">
              {/* Search Box & Category Selector */}
              <div className="space-y-2">
                <div className="relative flex items-center">
                  <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-400 absolute start-3 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder={k.aiKbSearchPlaceholder}
                    className="w-full bg-white dark:bg-slate-950 border border-stone-300 dark:border-slate-800 rounded-xl ps-9 pe-8 py-2 text-xs text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-500/70 min-h-[38px] touch-manipulation"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={onClearSearch}
                      className="absolute end-2 text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 p-1 rounded cursor-pointer touch-manipulation"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* Category Filter Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-0.5 scrollbar-none text-[11px] select-none">
                  <button
                    type="button"
                    onClick={() => onCategoryChange('all')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer touch-manipulation min-h-[32px] shrink-0 ${
                      activeCategory === 'all'
                        ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/40 font-bold'
                        : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                    }`}
                  >
                    {k.aiKbCatAll} ({totalCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => onCategoryChange('sovereign')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer touch-manipulation min-h-[32px] shrink-0 ${
                      activeCategory === 'sovereign'
                        ? 'bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40 font-bold'
                        : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                    }`}
                  >
                    {k.aiKbCatImmunity}
                  </button>
                  <button
                    type="button"
                    onClick={() => onCategoryChange('faq')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer touch-manipulation min-h-[32px] shrink-0 ${
                      activeCategory === 'faq'
                        ? 'bg-cyan-50 dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-500/40 font-bold'
                        : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                    }`}
                  >
                    {k.aiKbCatFaq}
                  </button>
                </div>
              </div>

              {/* Accordion Q&A List */}
              <div className="faq-list max-h-[220px] sm:max-h-[260px] overflow-y-auto space-y-2 pe-1 overscroll-contain [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] dark:[scrollbar-color:#334155_transparent]">
                {filteredKnowledge.length === 0 ? (
                  <div className="p-4 text-center text-slate-600 dark:text-slate-400 text-xs bg-white dark:bg-slate-950/60 rounded-xl border border-stone-200 dark:border-slate-800">
                    {k.aiKbNoMatch}
                  </div>
                ) : (
                  filteredKnowledge.map((item) => {
                    const isExpanded = expandedFaqId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-stone-200 dark:border-slate-800/90 bg-white dark:bg-slate-950/80 overflow-hidden transition-all duration-200 hover:border-emerald-400 dark:hover:border-emerald-500/40 shadow-sm"
                      >
                        <button
                          type="button"
                          onClick={() => onToggleFaqItem(item.id)}
                          aria-expanded={isExpanded}
                          className="w-full text-start flex items-center justify-between gap-2.5 p-3 min-h-[44px] text-slate-800 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-300 active:text-emerald-700 dark:active:text-emerald-300 text-xs font-medium cursor-pointer touch-manipulation select-none active:bg-stone-100 dark:active:bg-slate-900/90 focus:outline-none"
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            {item.category === 'sovereign' ? (
                              <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                            ) : (
                              <HelpCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            )}
                            <span className="line-clamp-2 leading-snug">{item.question}</span>
                          </div>
                          <div className="shrink-0 flex items-center gap-1.5">
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 transition-transform duration-200" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0 transition-transform duration-200" />
                            )}
                          </div>
                        </button>

                        <div
                          className={`transition-[max-height,opacity] duration-300 ease-in-out overflow-hidden ${
                            isExpanded
                              ? 'max-h-[500px] opacity-100 border-t border-stone-200 dark:border-slate-800/60'
                              : 'max-h-0 opacity-0'
                          }`}
                        >
                          <div className="p-3 text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed bg-[#FAF8F4] dark:bg-slate-950/90 space-y-2.5">
                            <p className="whitespace-pre-line leading-relaxed">{item.answer}</p>

                            <div className="flex items-center justify-between pt-1.5 border-t border-stone-200 dark:border-slate-800/50">
                              <span className="text-[9px] text-slate-500 dark:text-slate-500 font-mono">
                                {item.categoryLabel}
                              </span>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onCopyAnswer(item.id, item.answer);
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 rounded-lg text-[10px] font-bold transition cursor-pointer touch-manipulation min-h-[32px]"
                                  title={k.aiCopyTitle}
                                >
                                  {copiedId === item.id ? (
                                    <>
                                      <Check className="w-3 h-3 text-slate-950" />
                                      <span className="text-slate-950">{k.aiCopiedBtn}</span>
                                    </>
                                  ) : (
                                    <span>{k.aiCopyBtn}</span>
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onAskInChat(item.question);
                                  }}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950 hover:bg-emerald-100 dark:hover:bg-emerald-900 border border-emerald-300 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 rounded-lg text-[10px] font-bold transition active:scale-95 cursor-pointer touch-manipulation min-h-[32px]"
                                >
                                  <MessageSquare className="w-3 h-3" />
                                  <span>{k.aiAskChatBtn}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

AssistantKnowledgeAccordion.displayName = 'AssistantKnowledgeAccordion';
