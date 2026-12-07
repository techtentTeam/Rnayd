import React from 'react';
import { Award, BookOpen, ExternalLink, Sparkles, Users } from 'lucide-react';
import { TranslationSchema } from '../../lib/i18n/types';

export type HomeCardAccent = 'emerald' | 'amber' | 'blue' | 'teal' | 'indigo' | 'sky';

export interface HomeStatCardItem {
  key: string;
  cqmId: string;
  accent: HomeCardAccent;
  borderClass: string;
  iconClass: string;
  Icon: React.ComponentType<{ className?: string }>;
  value: string | number;
  label: string;
  title: string;
  purpose: string;
  controls: string;
  instructions: string;
}

export interface HomeSectorCardItem {
  tab: string;
  cqmId: string;
  accent: HomeCardAccent;
  borderClass: string;
  iconBoxClass: string;
  titleHoverClass: string;
  accentTextClass: string;
  Icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  badge: string;
  cqmTitle: string;
  cqmPurpose: string;
  cqmControls: string;
  cqmInstructions: string;
}

export interface HomeBlogCardItem {
  sectionId: string;
  cqmId: string;
  accent: HomeCardAccent;
  cardBorderClass: string;
  badgeClass: string;
  titleHoverClass: string;
  accentTextClass: string;
  badge: string;
  title: string;
  summary: string;
  cta: string;
  author: string;
  cqmTitle: string;
  cqmPurpose: string;
  cqmControls: string;
  cqmInstructions: string;
}

export function buildHomeStatCards(
  t: TranslationSchema,
  counts: {
    totalPublishersCount: number;
    totalVisitsCount: number;
    dalalCount: number;
    raedaCount: number;
  }
): HomeStatCardItem[] {
  return [
    {
      key: 'channels',
      cqmId: 'cqm-home-stat-channels-btn',
      accent: 'emerald',
      borderClass: 'hover:border-emerald-400 dark:hover:border-emerald-500/30',
      iconClass: 'text-emerald-600 dark:text-emerald-400',
      Icon: Users,
      value: counts.totalPublishersCount,
      label: t.homeStatChannelsLabel,
      title: t.cqmHomeStatChannelsTitle,
      purpose: t.cqmHomeStatChannelsPurpose,
      controls: t.cqmHomeStatChannelsControls,
      instructions: t.cqmHomeStatChannelsInstructions,
    },
    {
      key: 'visits',
      cqmId: 'cqm-home-stat-visits-btn',
      accent: 'teal',
      borderClass: 'hover:border-teal-400 dark:hover:border-teal-500/30',
      iconClass: 'text-teal-600 dark:text-teal-400',
      Icon: ExternalLink,
      value: counts.totalVisitsCount.toLocaleString(),
      label: t.homeStatVisitsLabel,
      title: t.cqmHomeStatVisitsTitle,
      purpose: t.cqmHomeStatVisitsPurpose,
      controls: t.cqmHomeStatVisitsControls,
      instructions: t.cqmHomeStatVisitsInstructions,
    },
    {
      key: 'dalal',
      cqmId: 'cqm-home-stat-dalal-btn',
      accent: 'amber',
      borderClass: 'hover:border-amber-400 dark:hover:border-amber-500/30',
      iconClass: 'text-amber-600 dark:text-amber-400',
      Icon: BookOpen,
      value: counts.dalalCount,
      label: t.homeStatDalalLabel,
      title: t.cqmHomeStatDalalTitle,
      purpose: t.cqmHomeStatDalalPurpose,
      controls: t.cqmHomeStatDalalControls,
      instructions: t.cqmHomeStatDalalInstructions,
    },
    {
      key: 'raeda',
      cqmId: 'cqm-home-stat-raeda-btn',
      accent: 'indigo',
      borderClass: 'hover:border-indigo-400 dark:hover:border-indigo-500/30',
      iconClass: 'text-indigo-600 dark:text-indigo-400',
      Icon: Award,
      value: counts.raedaCount,
      label: t.homeStatRaedaLabel,
      title: t.cqmHomeStatRaedaTitle,
      purpose: t.cqmHomeStatRaedaPurpose,
      controls: t.cqmHomeStatRaedaControls,
      instructions: t.cqmHomeStatRaedaInstructions,
    },
  ];
}

export function buildHomeSectorCards(t: TranslationSchema): HomeSectorCardItem[] {
  return [
    {
      tab: 'jasmine',
      cqmId: 'cqm-home-jasmine-btn',
      accent: 'amber',
      borderClass: 'hover:border-amber-400 dark:hover:border-amber-500/50',
      iconBoxClass: 'bg-amber-50 border-amber-200 text-amber-600 dark:bg-amber-500/10 dark:border-amber-500/20 dark:text-amber-400',
      titleHoverClass: 'group-hover:text-amber-700 dark:group-hover:text-amber-300',
      accentTextClass: 'text-amber-700 dark:text-amber-400',
      Icon: Sparkles,
      title: t.jasmineSector,
      desc: t.jasmineDesc,
      badge: t.homeJasmineBadge,
      cqmTitle: t.cqmHomeJasmineTitle,
      cqmPurpose: t.cqmHomeJasminePurpose,
      cqmControls: t.cqmHomeJasmineControls,
      cqmInstructions: t.cqmHomeJasmineInstructions,
    },
    {
      tab: 'dalal',
      cqmId: 'cqm-home-dalal-btn',
      accent: 'teal',
      borderClass: 'hover:border-teal-400 dark:hover:border-teal-500/50',
      iconBoxClass: 'bg-teal-50 border-teal-200 text-teal-600 dark:bg-teal-500/10 dark:border-teal-500/20 dark:text-teal-400',
      titleHoverClass: 'group-hover:text-teal-700 dark:group-hover:text-teal-300',
      accentTextClass: 'text-teal-700 dark:text-teal-400',
      Icon: BookOpen,
      title: t.dalalSector,
      desc: t.dalalDesc,
      badge: t.homeDalalBadge,
      cqmTitle: t.cqmHomeDalalTitle,
      cqmPurpose: t.cqmHomeDalalPurpose,
      cqmControls: t.cqmHomeDalalControls,
      cqmInstructions: t.cqmHomeDalalInstructions,
    },
    {
      tab: 'raeda',
      cqmId: 'cqm-home-raeda-btn',
      accent: 'indigo',
      borderClass: 'hover:border-indigo-400 dark:hover:border-indigo-500/50',
      iconBoxClass: 'bg-indigo-50 border-indigo-200 text-indigo-600 dark:bg-indigo-500/10 dark:border-indigo-500/20 dark:text-indigo-400',
      titleHoverClass: 'group-hover:text-indigo-700 dark:group-hover:text-indigo-300',
      accentTextClass: 'text-indigo-700 dark:text-indigo-400',
      Icon: Award,
      title: t.raedaSector,
      desc: t.raedaDesc,
      badge: t.homeRaedaBadge,
      cqmTitle: t.cqmHomeRaedaTitle,
      cqmPurpose: t.cqmHomeRaedaPurpose,
      cqmControls: t.cqmHomeRaedaControls,
      cqmInstructions: t.cqmHomeRaedaInstructions,
    },
  ];
}

export function buildHomeBlogCards(t: TranslationSchema): HomeBlogCardItem[] {
  return [
    {
      sectionId: 'sec-title',
      cqmId: 'cqm-home-blog-1-btn',
      accent: 'emerald',
      cardBorderClass: 'border-emerald-200 hover:border-emerald-400 dark:border-emerald-500/30 dark:hover:border-emerald-500/70',
      badgeClass: 'text-emerald-800 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-500/10 dark:border-emerald-500/20',
      titleHoverClass: 'group-hover:text-emerald-700 dark:group-hover:text-emerald-300',
      accentTextClass: 'text-emerald-700 dark:text-emerald-400',
      badge: t.homeBlog1Badge,
      title: t.homeBlog1Title,
      summary: t.homeBlog1Summary,
      cta: t.homeBlog1Cta,
      author: t.homeBlog1Author,
      cqmTitle: t.cqmHomeBlog1Title,
      cqmPurpose: t.cqmHomeBlog1Purpose,
      cqmControls: t.cqmHomeBlog1Controls,
      cqmInstructions: t.cqmHomeBlog1Instructions,
    },
    {
      sectionId: 'sec-1',
      cqmId: 'cqm-home-blog-2-btn',
      accent: 'teal',
      cardBorderClass: 'border-stone-200 hover:border-teal-400 dark:border-slate-800 dark:hover:border-teal-500/60',
      badgeClass: 'text-teal-800 bg-teal-50 border-teal-200 dark:text-teal-400 dark:bg-teal-500/10 dark:border-teal-500/20',
      titleHoverClass: 'group-hover:text-teal-700 dark:group-hover:text-teal-300',
      accentTextClass: 'text-teal-700 dark:text-teal-400',
      badge: t.homeBlog2Badge,
      title: t.homeBlog2Title,
      summary: t.homeBlog2Summary,
      cta: t.homeBlog2Cta,
      author: t.homeBlog2Author,
      cqmTitle: t.cqmHomeBlog2Title,
      cqmPurpose: t.cqmHomeBlog2Purpose,
      cqmControls: t.cqmHomeBlog2Controls,
      cqmInstructions: t.cqmHomeBlog2Instructions,
    },
    {
      sectionId: 'sec-3',
      cqmId: 'cqm-home-blog-3-btn',
      accent: 'amber',
      cardBorderClass: 'border-stone-200 hover:border-amber-400 dark:border-slate-800 dark:hover:border-amber-500/60',
      badgeClass: 'text-amber-800 bg-amber-50 border-amber-200 dark:text-amber-400 dark:bg-amber-500/10 dark:border-amber-500/20',
      titleHoverClass: 'group-hover:text-amber-700 dark:group-hover:text-amber-300',
      accentTextClass: 'text-amber-700 dark:text-amber-400',
      badge: t.homeBlog3Badge,
      title: t.homeBlog3Title,
      summary: t.homeBlog3Summary,
      cta: t.homeBlog3Cta,
      author: t.homeBlog3Author,
      cqmTitle: t.cqmHomeBlog3Title,
      cqmPurpose: t.cqmHomeBlog3Purpose,
      cqmControls: t.cqmHomeBlog3Controls,
      cqmInstructions: t.cqmHomeBlog3Instructions,
    },
    {
      sectionId: 'sec-8',
      cqmId: 'cqm-home-blog-4-btn',
      accent: 'sky',
      cardBorderClass: 'border-stone-200 hover:border-sky-400 dark:border-slate-800 dark:hover:border-sky-500/60',
      badgeClass: 'text-sky-800 bg-sky-50 border-sky-200 dark:text-sky-400 dark:bg-sky-500/10 dark:border-sky-500/20',
      titleHoverClass: 'group-hover:text-sky-700 dark:group-hover:text-sky-300',
      accentTextClass: 'text-sky-700 dark:text-sky-400',
      badge: t.homeBlog4Badge,
      title: t.homeBlog4Title,
      summary: t.homeBlog4Summary,
      cta: t.homeBlog4Cta,
      author: t.homeBlog4Author,
      cqmTitle: t.cqmHomeBlog4Title,
      cqmPurpose: t.cqmHomeBlog4Purpose,
      cqmControls: t.cqmHomeBlog4Controls,
      cqmInstructions: t.cqmHomeBlog4Instructions,
    },
  ];
}
