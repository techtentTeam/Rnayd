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
  isAr: boolean,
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
      borderClass: 'hover:border-emerald-500/30',
      iconClass: 'text-emerald-400',
      Icon: Users,
      value: counts.totalPublishersCount,
      label: isAr ? 'قنوات إنسانية معتمدة' : 'Verified Channels',
      title: t.cqmHomeStatChannelsTitle,
      purpose: t.cqmHomeStatChannelsPurpose,
      controls: t.cqmHomeStatChannelsControls,
      instructions: t.cqmHomeStatChannelsInstructions,
    },
    {
      key: 'visits',
      cqmId: 'cqm-home-stat-visits-btn',
      accent: 'teal',
      borderClass: 'hover:border-teal-500/30',
      iconClass: 'text-teal-400',
      Icon: ExternalLink,
      value: counts.totalVisitsCount.toLocaleString(),
      label: isAr ? 'توجيه خارجي مباشر' : 'Outbound Redirections',
      title: t.cqmHomeStatVisitsTitle,
      purpose: t.cqmHomeStatVisitsPurpose,
      controls: t.cqmHomeStatVisitsControls,
      instructions: t.cqmHomeStatVisitsInstructions,
    },
    {
      key: 'dalal',
      cqmId: 'cqm-home-stat-dalal-btn',
      accent: 'amber',
      borderClass: 'hover:border-amber-500/30',
      iconClass: 'text-amber-400',
      Icon: BookOpen,
      value: counts.dalalCount,
      label: isAr ? 'قنوات مرحلة التمكين (دلال)' : 'Dalal Transition Stage',
      title: t.cqmHomeStatDalalTitle,
      purpose: t.cqmHomeStatDalalPurpose,
      controls: t.cqmHomeStatDalalControls,
      instructions: t.cqmHomeStatDalalInstructions,
    },
    {
      key: 'raeda',
      cqmId: 'cqm-home-stat-raeda-btn',
      accent: 'indigo',
      borderClass: 'hover:border-indigo-500/30',
      iconClass: 'text-indigo-400',
      Icon: Award,
      value: counts.raedaCount,
      label: isAr ? 'قصص تخرج مكتفية (رائدة)' : 'Raeda Success Archive',
      title: t.cqmHomeStatRaedaTitle,
      purpose: t.cqmHomeStatRaedaPurpose,
      controls: t.cqmHomeStatRaedaControls,
      instructions: t.cqmHomeStatRaedaInstructions,
    },
  ];
}

export function buildHomeSectorCards(
  t: TranslationSchema,
  isAr: boolean
): HomeSectorCardItem[] {
  return [
    {
      tab: 'jasmine',
      cqmId: 'cqm-home-jasmine-btn',
      accent: 'amber',
      borderClass: 'hover:border-amber-500/50',
      iconBoxClass: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
      titleHoverClass: 'group-hover:text-amber-300',
      accentTextClass: 'text-amber-400',
      Icon: Sparkles,
      title: t.jasmineSector,
      desc: t.jasmineDesc,
      badge: isAr ? 'رابط مرجعي موحد بدون إعلانات' : 'Unified Reference Bio Link',
      cqmTitle: t.cqmHomeJasmineTitle,
      cqmPurpose: t.cqmHomeJasminePurpose,
      cqmControls: t.cqmHomeJasmineControls,
      cqmInstructions: t.cqmHomeJasmineInstructions,
    },
    {
      tab: 'dalal',
      cqmId: 'cqm-home-dalal-btn',
      accent: 'teal',
      borderClass: 'hover:border-teal-500/50',
      iconBoxClass: 'bg-teal-500/10 border-teal-500/20 text-teal-400',
      titleHoverClass: 'group-hover:text-teal-300',
      accentTextClass: 'text-teal-400',
      Icon: BookOpen,
      title: t.dalalSector,
      desc: t.dalalDesc,
      badge: isAr ? 'مرحلة الانتقال والتمكين الذاتي' : 'Growth & Self-Sustainability',
      cqmTitle: t.cqmHomeDalalTitle,
      cqmPurpose: t.cqmHomeDalalPurpose,
      cqmControls: t.cqmHomeDalalControls,
      cqmInstructions: t.cqmHomeDalalInstructions,
    },
    {
      tab: 'raeda',
      cqmId: 'cqm-home-raeda-btn',
      accent: 'indigo',
      borderClass: 'hover:border-indigo-500/50',
      iconBoxClass: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
      titleHoverClass: 'group-hover:text-indigo-300',
      accentTextClass: 'text-indigo-400',
      Icon: Award,
      title: t.raedaSector,
      desc: t.raedaDesc,
      badge: isAr ? 'تأثيث أرشيف النجاح وإفساح الطابور' : 'Success Stories & Space Creation',
      cqmTitle: t.cqmHomeRaedaTitle,
      cqmPurpose: t.cqmHomeRaedaPurpose,
      cqmControls: t.cqmHomeRaedaControls,
      cqmInstructions: t.cqmHomeRaedaInstructions,
    },
  ];
}

export function buildHomeBlogCards(
  t: TranslationSchema,
  isAr: boolean
): HomeBlogCardItem[] {
  return [
    {
      sectionId: 'sec-title',
      cqmId: 'cqm-home-blog-1-btn',
      accent: 'emerald',
      cardBorderClass: 'border-emerald-500/30 hover:border-emerald-500/70',
      badgeClass: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      titleHoverClass: 'group-hover:text-emerald-300',
      accentTextClass: 'text-emerald-400',
      badge: isAr ? 'المقال المرجعي الرئيسي' : 'Featured Master Article',
      title: isAr ? '1. كيف يمكن للتقنية أن تستعيد دورها الإنساني؟' : '1. How Can Technology Regain Its Human Role?',
      summary: isAr ? 'البعد الحضاري لنظرية اقتصاد الانتباه التبادلي - المفهوم، المبادئ، والميثاق الحضاري.' : 'The Civilizational Dimension of Reciprocal Attention Economy Theory.',
      cta: isAr ? 'اقرأ المقال كاملاً مع الفهرس' : 'Read Article & Index',
      author: isAr ? 'بقلم: فايز الجبالي' : 'By Fayez Al-Jebali',
      cqmTitle: t.cqmHomeBlog1Title,
      cqmPurpose: t.cqmHomeBlog1Purpose,
      cqmControls: t.cqmHomeBlog1Controls,
      cqmInstructions: t.cqmHomeBlog1Instructions,
    },
    {
      sectionId: 'sec-1',
      cqmId: 'cqm-home-blog-2-btn',
      accent: 'teal',
      cardBorderClass: 'border-slate-800 hover:border-teal-500/60',
      badgeClass: 'text-teal-400 bg-teal-500/10 border-teal-500/20',
      titleHoverClass: 'group-hover:text-teal-300',
      accentTextClass: 'text-teal-400',
      badge: isAr ? 'البعد الأول والرئيسي' : 'Human at the Center',
      title: isAr ? '2. إعادة الإنسان إلى مركز التقنية وتحويل الاتصال إلى علاقة' : '2. Human at Tech Center & Relations',
      summary: isAr ? 'الإنسان غاية التقنية الأساسية لتعزيز الكرامة والفرص وليس لزيادة معدلات الاستهلاك.' : 'Technology as a means for human dignity, not consumption.',
      cta: isAr ? 'انتقل إلى القسم بداخل المدونة' : 'Jump to Section',
      author: isAr ? 'فايز الجبالي' : 'Fayez Al-Jebali',
      cqmTitle: t.cqmHomeBlog2Title,
      cqmPurpose: t.cqmHomeBlog2Purpose,
      cqmControls: t.cqmHomeBlog2Controls,
      cqmInstructions: t.cqmHomeBlog2Instructions,
    },
    {
      sectionId: 'sec-3',
      cqmId: 'cqm-home-blog-3-btn',
      accent: 'amber',
      cardBorderClass: 'border-slate-800 hover:border-amber-500/60',
      badgeClass: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      titleHoverClass: 'group-hover:text-amber-300',
      accentTextClass: 'text-amber-400',
      badge: isAr ? 'الانتباه والمسؤولية' : 'Attention & Responsibility',
      title: isAr ? '3. تحويل الانتباه إلى مسؤولية وثقافة مشاركة يومية' : '3. Attention into Daily Action',
      summary: isAr ? 'اعتبار الانتباه مسؤولية أخلاقية لربط التعاون الإنساني بالاستخدام اليومي للتقنية.' : 'Turning attention into ethical responsibility and social bridge.',
      cta: isAr ? 'تصفح القسم في المدونة' : 'Read Section',
      author: isAr ? 'مدونة الفكر' : 'Blog Paper',
      cqmTitle: t.cqmHomeBlog3Title,
      cqmPurpose: t.cqmHomeBlog3Purpose,
      cqmControls: t.cqmHomeBlog3Controls,
      cqmInstructions: t.cqmHomeBlog3Instructions,
    },
    {
      sectionId: 'sec-8',
      cqmId: 'cqm-home-blog-4-btn',
      accent: 'sky',
      cardBorderClass: 'border-slate-800 hover:border-sky-500/60',
      badgeClass: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
      titleHoverClass: 'group-hover:text-sky-300',
      accentTextClass: 'text-sky-400',
      badge: isAr ? 'الميثاق الحضاري' : 'Civilizational Covenant',
      title: isAr ? '4. الميثاق الحضاري لنظرية اقتصاد الانتباه التبادلي' : '4. Civilizational Covenant & Impact',
      summary: isAr ? 'وثيقة تحدد الغاية الحضارية: معيار نجاح التقنية بمدى ما تضيفه من كرامة واستدامة إنسانية.' : 'A document defining technology success by added human dignity and ecology.',
      cta: isAr ? 'اقرأ الميثاق الحضاري كاملاً' : 'Read Full Covenant',
      author: isAr ? 'فايز الجبالي' : 'Fayez Al-Jebali',
      cqmTitle: t.cqmHomeBlog4Title,
      cqmPurpose: t.cqmHomeBlog4Purpose,
      cqmControls: t.cqmHomeBlog4Controls,
      cqmInstructions: t.cqmHomeBlog4Instructions,
    },
  ];
}
