export interface FitProfile {
  height: string; // e.g. 5'8"
  weight?: string; // numeric weight as string (optional)
  waist: string;  // e.g. 32
  hip: string;    // e.g. 40
  waistFit: string; // 'Snug' | 'Slightly Relaxed' | 'Relaxed'
  rise: string; // 'High Rise' | 'Mid Rise' | 'Low Rise'
  thighFit: string; // 'Fitted' | 'Relaxed' | 'Loose'
  brands: string[]; // list of chosen denim brands
  brandSizes: Record<string, string>; // size worn for each brand, e.g. { "Levi's": "30" }
  frustration: string; // e.g. "Waist Gap", "Hip Tightness", etc.
}

export type OnboardingFlow = 'landing' | 'manual' | 'voice' | 'completion';
