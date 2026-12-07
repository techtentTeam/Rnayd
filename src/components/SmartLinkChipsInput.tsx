import React, { useState } from 'react';
import { AlertCircle, LinkIcon, Plus, Trash2, Video } from 'lucide-react';
import type { Language } from '../types';
import { formatI18nTemplate, resolveUiLang } from '../lib/i18n/bundles/bundle3a/domainGeoLabels';
import { getBundle3bJasmine } from '../lib/i18n/bundles/bundle3b';

export interface SocialLink {
  id: string;
  url: string;
  platform: 'youtube' | 'tiktok' | 'instagram' | 'x' | 'facebook' | 'vimeo' | 'generic';
  label: string;
  badgeColor: string;
  borderColor: string;
}

interface SmartLinkChipsInputProps {
  links: SocialLink[];
  onChange: (links: SocialLink[]) => void;
  isAr?: boolean;
  lang?: Language;
}

export const SmartLinkChipsInput: React.FC<SmartLinkChipsInputProps> = ({
  links,
  onChange,
  isAr = true,
  lang,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const resolvedLang = resolveUiLang(lang, isAr);
  const j = getBundle3bJasmine(resolvedLang);

  const detectPlatform = (url: string): Omit<SocialLink, 'id' | 'url'> => {
    let hostname = '';
    try {
      const normalized = url.trim().startsWith('http') ? url.trim() : `https://${url.trim()}`;
      const parsed = new URL(normalized);
      hostname = parsed.hostname.toLowerCase();
    } catch {
      hostname = url.trim().toLowerCase();
    }

    const matchesDomain = (domain: string) => hostname === domain || hostname.endsWith('.' + domain);

    if (matchesDomain('youtube.com') || matchesDomain('youtu.be')) {
      return {
        platform: 'youtube',
        label: 'YouTube',
        badgeColor: 'bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/30',
        borderColor: 'border-red-500',
      };
    }
    if (matchesDomain('tiktok.com')) {
      return {
        platform: 'tiktok',
        label: 'TikTok',
        badgeColor: 'bg-cyan-50 dark:bg-cyan-500/10 text-cyan-800 dark:text-cyan-300 border-cyan-200 dark:border-cyan-500/30',
        borderColor: 'border-cyan-500 dark:border-cyan-400',
      };
    }
    if (matchesDomain('instagram.com')) {
      return {
        platform: 'instagram',
        label: 'Instagram',
        badgeColor: 'bg-pink-50 dark:bg-pink-500/10 text-pink-700 dark:text-pink-400 border-pink-200 dark:border-pink-500/30',
        borderColor: 'border-pink-500',
      };
    }
    if (matchesDomain('twitter.com') || matchesDomain('x.com')) {
      return {
        platform: 'x',
        label: 'X (Twitter)',
        badgeColor: 'bg-stone-100 dark:bg-slate-400/10 text-slate-800 dark:text-slate-200 border-stone-300 dark:border-slate-500/30',
        borderColor: 'border-stone-400 dark:border-slate-300',
      };
    }
    if (matchesDomain('facebook.com') || matchesDomain('fb.watch') || matchesDomain('fb.com')) {
      return {
        platform: 'facebook',
        label: 'Facebook',
        badgeColor: 'bg-sky-50 dark:bg-blue-500/10 text-sky-700 dark:text-blue-400 border-sky-200 dark:border-blue-500/30',
        borderColor: 'border-sky-500 dark:border-blue-500',
      };
    }
    if (matchesDomain('vimeo.com')) {
      return {
        platform: 'vimeo',
        label: 'Vimeo',
        badgeColor: 'bg-teal-50 dark:bg-teal-500/10 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-500/30',
        borderColor: 'border-teal-500 dark:border-teal-400',
      };
    }

    return {
      platform: 'generic',
      label: j.slGenericLabel,
      badgeColor: 'bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/30',
      borderColor: 'border-amber-500 dark:border-amber-400',
    };
  };

  const handleAddLink = (rawUrl: string) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) return;

    const isValidUrl = /^(https?:\/\/)?([\w.-]+)+[\w\-_~:/?#[\]@!$&'()*+,;=.]+/i.test(trimmed);
    if (!isValidUrl) {
      setErrorMsg(j.slInvalidUrlErr);
      return;
    }

    if (links.some((link) => link.url.toLowerCase() === trimmed.toLowerCase())) {
      setErrorMsg(j.slDuplicateErr);
      return;
    }

    const platformInfo = detectPlatform(trimmed);
    const newLink: SocialLink = {
      id: `link-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      url: trimmed.startsWith('http') ? trimmed : `https://${trimmed}`,
      ...platformInfo,
    };

    onChange([...links, newLink]);
    setInputValue('');
    setErrorMsg(null);
  };

  const handleRemoveLink = (id: string) => {
    onChange(links.filter((link) => link.id !== id));
  };

  return (
    <div className="w-full space-y-3">
      <div className="flex justify-between items-center text-xs md:text-sm font-medium text-slate-800 dark:text-slate-200">
        <label htmlFor="smart-link-input" className="flex items-center gap-2">
          <Video className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span>{j.slFieldLabel}</span>
          <span className="text-amber-600 dark:text-amber-400 font-bold">*</span>
        </label>
        {links.length > 0 && (
          <span className="text-xs text-amber-800 dark:text-amber-400/90 bg-amber-50 dark:bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-200 dark:border-amber-500/30 font-bold">
            {formatI18nTemplate(links.length === 1 ? j.slCountOneTpl : j.slCountManyTpl, {
              count: links.length,
            })}
          </span>
        )}
      </div>

      <div className="relative flex items-center" dir="ltr">
        <div className="absolute start-3.5 text-slate-500 dark:text-slate-400 pointer-events-none">
          <LinkIcon className="w-4 h-4 text-slate-500" />
        </div>

        <input
          id="smart-link-input"
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          onPaste={(e) => {
            const pastedText = e.clipboardData.getData('text');
            setTimeout(() => handleAddLink(pastedText), 50);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddLink(inputValue);
            }
          }}
          placeholder={j.slPlaceholder}
          className="w-full ps-11 pe-20 py-3 bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700/80 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-xs md:text-sm focus:outline-none focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500/50 transition-all text-start"
          dir="ltr"
        />

        <button
          type="button"
          onClick={() => handleAddLink(inputValue)}
          disabled={!inputValue.trim()}
          className="absolute end-2 px-3 py-1.5 bg-amber-100 hover:bg-amber-500 dark:bg-amber-500/20 dark:hover:bg-amber-500 text-amber-800 hover:text-white dark:text-amber-300 dark:hover:text-slate-950 text-xs font-semibold rounded-lg border border-amber-300 dark:border-amber-500/30 transition-all disabled:opacity-0 disabled:pointer-events-none flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{j.slAddBtn}</span>
        </button>
      </div>

      {errorMsg && (
        <p className="text-xs text-rose-700 dark:text-rose-400 font-medium flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </p>
      )}

      {links.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {links.map((link) => (
            <div
              key={link.id}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium ${link.badgeColor} backdrop-blur-sm transition-all hover:scale-[1.02]`}
            >
              <span className="font-bold uppercase tracking-wider text-[11px]">{link.label}</span>
              <span className="text-slate-600 dark:text-slate-400 max-w-[160px] truncate dir-ltr font-mono text-[11px]" dir="ltr">
                {link.url.replace(/^https?:\/\/(www\.)?/, '')}
              </span>
              <button
                type="button"
                onClick={() => handleRemoveLink(link.id)}
                className="ms-1 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-0.5 rounded-full hover:bg-rose-100 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                title={j.slRemoveTitle}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <p className="text-[11px] text-slate-600 dark:text-slate-400 font-normal">{j.slHint}</p>
    </div>
  );
};
