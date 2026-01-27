
export type LocationType = 'Home' | 'Office' | 'Cafe' | 'Park';
export type CompanionType = 'Alone' | 'Friends' | 'Partner' | 'Family';
export type LanguageCode = 'en' | 'ko' | 'cn' | 'jp' | 'vi' | 'id';

export interface Recommendation {
  title: string;
  subtitle: string;
  reason: string;
  cost: string;
  duration: string;
  distance: string;
  persona: string;
}

export type Screen = 'home' | 'result' | 'loading' | 'history' | 'profile' | 'explore' | 'settings' | 'mbti-selector' | 'mbti-quiz';
