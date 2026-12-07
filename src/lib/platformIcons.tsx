import React from 'react';
import {
  Youtube,
  Send,
  X as XIcon,
  Facebook,
  Instagram,
  Video,
  PlaySquare,
  Tv,
  Radio,
  Gamepad2,
  BookOpen,
  Film,
  MessageCircle,
  MessageSquare,
  Share2,
  ShieldCheck,
  Users,
  Compass,
  Music,
  Globe,
  Play,
  Sparkles,
} from 'lucide-react';
import { PlatformType } from '../types';

export const getPlatformIcon = (platform: PlatformType, className: string = 'w-4 h-4'): React.ReactNode => {
  switch (platform) {
    // Global & North America
    case 'YouTube':
      return <Youtube className={`${className} text-red-500`} />;
    case 'TikTok':
      return <Video className={`${className} text-teal-600 dark:text-teal-400`} />;
    case 'Telegram':
      return <Send className={`${className} text-sky-600 dark:text-sky-400`} />;
    case 'X':
      return <XIcon className={`${className} text-slate-800 dark:text-slate-200`} />;
    case 'Instagram':
      return <Instagram className={`${className} text-pink-500`} />;
    case 'Facebook':
      return <Facebook className={`${className} text-blue-500`} />;
    case 'WhatsApp':
      return <MessageCircle className={`${className} text-emerald-500 dark:text-emerald-400`} />;
    case 'Rumble':
      return <PlaySquare className={`${className} text-lime-600 dark:text-lime-400`} />;
    case 'Twitch':
      return <Gamepad2 className={`${className} text-purple-600 dark:text-purple-400`} />;
    case 'Kick':
      return <Radio className={`${className} text-green-600 dark:text-green-400`} />;
    case 'Substack':
      return <BookOpen className={`${className} text-orange-500 dark:text-orange-400`} />;
    case 'Vimeo':
      return <Film className={`${className} text-cyan-600 dark:text-cyan-400`} />;

    // Asia & Pacific
    case 'Bilibili':
      return <Tv className={`${className} text-sky-500 dark:text-sky-400`} />;
    case 'WeChat':
      return <MessageSquare className={`${className} text-emerald-500 dark:text-emerald-400`} />;
    case 'Kuaishou':
      return <Video className={`${className} text-amber-500 dark:text-amber-400`} />;
    case 'LINEVOOM':
      return <Sparkles className={`${className} text-green-600 dark:text-green-400`} />;
    case 'Aparat':
      return <PlaySquare className={`${className} text-rose-500 dark:text-rose-400`} />;
    case 'ShareChat':
      return <Share2 className={`${className} text-indigo-500 dark:text-indigo-400`} />;
    case 'Niconico':
      return <Tv className={`${className} text-slate-600 dark:text-slate-300`} />;

    // Europe
    case 'Dailymotion':
      return <Play className={`${className} text-blue-500 dark:text-blue-400`} />;
    case 'PeerTube':
      return <Share2 className={`${className} text-amber-500 dark:text-amber-400`} />;
    case 'Odysee':
      return <ShieldCheck className={`${className} text-red-500 dark:text-red-400`} />;

    // Russia & Eurasia
    case 'VKVideo':
      return <Tv className={`${className} text-sky-500 dark:text-sky-400`} />;
    case 'Rutube':
      return <PlaySquare className={`${className} text-cyan-600 dark:text-cyan-400`} />;
    case 'OKru':
      return <Users className={`${className} text-orange-500 dark:text-orange-400`} />;
    case 'Dzen':
      return <Compass className={`${className} text-slate-600 dark:text-slate-300`} />;

    // Africa
    case 'Ayoba':
      return <Globe className={`${className} text-amber-600 dark:text-yellow-400`} />;
    case 'Boomplay':
      return <Music className={`${className} text-teal-600 dark:text-teal-300`} />;

    // Latin America
    case 'Kwai':
      return <Video className={`${className} text-orange-600 dark:text-orange-400`} />;
    case 'Globoplay':
      return <Film className={`${className} text-rose-600 dark:text-rose-400`} />;

    case 'Website':
    default:
      return <Globe className={`${className} text-emerald-600 dark:text-emerald-400`} />;
  }
};
