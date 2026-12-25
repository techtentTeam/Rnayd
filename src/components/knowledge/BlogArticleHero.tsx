import React from 'react';
import { Award, Bookmark, Clock, Feather, UserCheck } from 'lucide-react';

export interface BlogArticleHeroLabels {
  categoryBadge: string;
  rightsBadge: string;
  originalNotice: string;
  readTime: string;
  certifiedBadge: string;
}

interface BlogArticleHeroProps {
  id: string;
  title: string;
  subtitle: string;
  authorLine: string;
  labels: BlogArticleHeroLabels;
  dir?: 'rtl' | 'ltr';
}

export const BlogArticleHero: React.FC<BlogArticleHeroProps> = React.memo(
  ({ id, title, subtitle, authorLine, labels, dir = 'rtl' }) => {
    return (
      <div id={id} className="space-y-4 border-b border-stone-200 dark:border-slate-800 pb-8">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 text-xs font-bold border border-emerald-200 dark:border-emerald-500/20">
            <Bookmark className="w-3.5 h-3.5" />
            <span>{labels.categoryBadge}</span>
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-stone-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300 text-xs font-semibold border border-stone-200 dark:border-slate-700">
            <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>{labels.rightsBadge}</span>
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs font-semibold border border-amber-200 dark:border-amber-500/30">
            <span>{labels.originalNotice}</span>
          </span>
        </div>

        <h1 dir={dir} className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
          {title}
        </h1>

        <p dir={dir} className="text-lg sm:text-xl font-bold text-emerald-700 dark:text-emerald-300 leading-relaxed">
          {subtitle}
        </p>

        <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400 pt-2 font-medium flex-wrap">
          <div className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800/50">
            <Feather className="w-4 h-4" />
            <span>{authorLine}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>{labels.readTime}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-slate-500" />
            <span>{labels.certifiedBadge}</span>
          </div>
        </div>
      </div>
    );
  }
);

BlogArticleHero.displayName = 'BlogArticleHero';
