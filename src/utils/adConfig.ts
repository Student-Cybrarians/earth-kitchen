import { sanitizeUserText } from './security';

export interface AdSettings {
  adsEnabled: boolean;
  admobBannerUnitId: string;
  adsenseClientId: string;
}

export interface KitchenSponsorItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  ctaLabel: string;
  accentClass: string;
  actionType: 'pantry' | 'updates' | 'settings';
}

const AD_SETTINGS_KEY = 'ek_ad_settings_v1';

const DEFAULT_AD_SETTINGS: AdSettings = {
  adsEnabled: true,
  admobBannerUnitId: '',
  adsenseClientId: '',
};

export const KITCHEN_SPONSORS: KitchenSponsorItem[] = [
  {
    id: 'sp-spice-box',
    tag: 'Sponsored · Kitchen Partner',
    title: 'Single-Origin Byadagi Chili, Tellicherry Pepper & Organic Millets',
    description:
      'Stock authentic regional tempering spices & flours matched directly to your Pantry Menu.',
    ctaLabel: 'Open Pantry Menu',
    accentClass: 'from-orange-500/15 via-stone-900 to-stone-950 border-orange-500/30',
    actionType: 'pantry',
  },
  {
    id: 'sp-cast-iron',
    tag: 'Sponsored · Cookware Studio',
    title: 'Pre-Seasoned Cast-Iron Dosa Tawa & Heavy Kadhai Setup',
    description:
      'Even thermal retention for lacy Neer Dosa, crisp Kori Rotti, and slow-simmered Chana Madra.',
    ctaLabel: 'Configure AdMob / Ad-Free',
    accentClass: 'from-amber-500/15 via-stone-900 to-stone-950 border-amber-500/30',
    actionType: 'settings',
  },
  {
    id: 'sp-ota-pro',
    tag: 'Partner Highlight · Clean Experience',
    title: "Earth's Kitchen Ad-Free & Direct Support",
    description:
      'Prefer zero sponsor banners while cooking? Toggle Ad-Free Studio anytime in Settings or tap Hide.',
    ctaLabel: 'Manage Ad Preferences',
    accentClass: 'from-emerald-500/15 via-stone-900 to-stone-950 border-emerald-500/30',
    actionType: 'settings',
  },
];

export const adConfig = {
  get(): AdSettings {
    try {
      const raw = localStorage.getItem(AD_SETTINGS_KEY);
      if (!raw) return DEFAULT_AD_SETTINGS;
      const parsed = JSON.parse(raw) as Partial<AdSettings>;
      return {
        adsEnabled: parsed.adsEnabled !== false,
        admobBannerUnitId: parsed.admobBannerUnitId ?? '',
        adsenseClientId: parsed.adsenseClientId ?? '',
      };
    } catch {
      return DEFAULT_AD_SETTINGS;
    }
  },

  set(next: AdSettings): AdSettings {
    const clean: AdSettings = {
      adsEnabled: Boolean(next.adsEnabled),
      admobBannerUnitId: sanitizeUserText(next.admobBannerUnitId, 80),
      adsenseClientId: sanitizeUserText(next.adsenseClientId, 80),
    };
    try {
      localStorage.setItem(AD_SETTINGS_KEY, JSON.stringify(clean));
    } catch {
      // Ignore quota errors
    }
    return clean;
  },
};
