// auth.ts — TypeScript types for authentication

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  phone?: string;
  avatar?: string | null;
  profile: UserProfile;
  profileCompletion: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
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
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
  };
}

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  register: (data: RegisterInput) => Promise<void>;
  login: (data: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}
