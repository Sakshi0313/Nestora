// user.ts — Types for user profile operations

export interface UpdateProfileInput {
  name?: string;
  phone?: string;
  profile?: {
    age?: number;
    occupation?: string;
    college?: string;
    company?: string;
    bio?: string;
    city?: string;
    preferredLocalities?: string[];
    minBudget?: number;
    maxBudget?: number;
    foodPreference?: 'vegetarian' | 'non-vegetarian' | 'vegan' | 'no-preference';
    smokingPreference?: 'non-smoker' | 'smoker' | 'no-preference';
    cleanlinessPreference?: 'very-clean' | 'moderately-clean' | 'relaxed' | 'no-preference';
    sleepSchedule?: 'early-bird' | 'night-owl' | 'flexible' | 'no-preference';
    workSchedule?: 'work-from-home' | 'office' | 'hybrid' | 'student' | 'no-preference';
    preferredRoommateGender?: 'male' | 'female' | 'no-preference';
    lifestyleTags?: string[];
    preferredAmenities?: string[];
  };
}

export interface PublicUser {
  _id: string;
  name: string;
  avatar?: string | null;
  profileCompletion: number;
  createdAt: string;
  profile: {
    bio?: string;
    city?: string;
    occupation?: string;
    college?: string;
    company?: string;
    lifestyleTags?: string[];
  };
}
