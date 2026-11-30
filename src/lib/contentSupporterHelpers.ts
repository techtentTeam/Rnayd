import { ContentSupporterQuickEditInput } from './profileSchemas';
import { TranslationSchema } from './i18n';

export interface ContentSupporterProfileState {
  id?: string;
  name?: string;
  email?: string;
  titleRole?: string;
  mainRegion?: string;
  role?: string;
  joinedAt?: string;
  isGuest?: boolean;
  updatedAt?: string;
}

export function createGuestContentSupporterProfile(): ContentSupporterProfileState {
  return {
    id: 'sup-guest',
    name: '',
    titleRole: '',
    email: '',
    mainRegion: undefined,
    role: 'CONTENT_SUPPORTER',
    isGuest: true,
  };
}

export function buildQuickEditDraftFromProfile(
  profile: ContentSupporterProfileState,
  defaultRegion: string
): ContentSupporterQuickEditInput {
  return {
    name: profile.name || '',
    email:
      profile.email && profile.email !== 'guest@noor-alamani.org'
        ? profile.email
        : '',
    titleRole: profile.titleRole || '',
    mainRegion: profile.mainRegion || defaultRegion,
  };
}

export function formatCsTemplate(template: string, name: string, platform?: string): string {
  return template
    .replace('{name}', name)
    .replace('{platform}', platform || '');
}

export function buildCsRegionOptions(t: TranslationSchema): Array<{ value: string; label: string }> {
  return [
    { value: 'الشرق الأوسط', label: t.csRegionMiddleEast },
    { value: 'شمال إفريقيا', label: t.csRegionNorthAfrica },
    { value: 'أوروبا', label: t.csRegionEurope },
    { value: 'أمريكا الشمالية', label: t.csRegionNorthAmerica },
    { value: 'جنوب شرق آسيا', label: t.csRegionSouthEastAsia },
    { value: 'إقليم مفتوح', label: t.csRegionGlobalOpen },
  ];
}
