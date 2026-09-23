/**
 * Helper to render Category Icon dynamically across Humanitarian Taxonomy UI
 * Protocol 18, 19, 88 & SRP
 */

import React from 'react';
import {
  Accessibility,
  AlertTriangle,
  Briefcase,
  Coins,
  Droplets,
  Flame,
  Globe,
  GraduationCap,
  Hammer,
  HeartHandshake,
  HeartPulse,
  Home,
  Leaf,
  ShieldAlert,
  Smile,
  Sprout,
  UserCheck,
  Users,
  UtensilsCrossed,
} from 'lucide-react';

export const renderHumanitarianCategoryIcon = (iconName: string, className = 'w-5 h-5'): React.ReactElement => {
  switch (iconName) {
    case 'HeartPulse':
      return <HeartPulse className={className} />;
    case 'UtensilsCrossed':
      return <UtensilsCrossed className={className} />;
    case 'Droplets':
      return <Droplets className={className} />;
    case 'Home':
      return <Home className={className} />;
    case 'ShieldAlert':
      return <ShieldAlert className={className} />;
    case 'Smile':
      return <Smile className={className} />;
    case 'GraduationCap':
      return <GraduationCap className={className} />;
    case 'MapPinOff':
      return <Globe className={className} />;
    case 'Coins':
      return <Coins className={className} />;
    case 'Briefcase':
      return <Briefcase className={className} />;
    case 'Flame':
      return <Flame className={className} />;
    case 'AlertOctagon':
      return <AlertTriangle className={className} />;
    case 'Leaf':
      return <Leaf className={className} />;
    case 'Sprout':
      return <Sprout className={className} />;
    case 'UserCheck':
      return <UserCheck className={className} />;
    case 'Accessibility':
      return <Accessibility className={className} />;
    case 'Users':
      return <Users className={className} />;
    case 'Hammer':
      return <Hammer className={className} />;
    default:
      return <HeartHandshake className={className} />;
  }
};
