// Local types for User UI
export interface PoliticalParty {
  id: string;
  name: string;
  symbol: string;
  description: string;
  foundedYear: number;
  state?: string;
  categories?: Category[];
  createdAt?: string | number;
  updatedAt?: string | number;
  // Extended fields returned by backend
  primaryLanguage?: string;
  supportedLanguages?: string[];
  // Related collections
  campaigns?: Array<{ id: string; title?: string; summary?: string }>;
  manifestos?: Array<{ id: string; title?: string; summary?: string }>;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  type: 'issue' | 'sector' | 'public_need' | 'other';
  // related collections returned by backend
  parties?: PoliticalParty[] | string[];
  campaigns?: Array<{ id: string; title?: string }>;
  manifestos?: Array<{ id: string; title?: string }>;
  manifestoPoints?: Array<{ id: string; title?: string; status?: string }>;
  predefinedAgendas?: Array<{ id: string; title?: string }>;
  primaryLanguage?: string;
  supportedLanguages?: string[];
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  // Optional profile fields - may be provided by user profile endpoints
  phone?: string;
  pincode?: string;
  area?: string;
  city?: string;
  state?: string;
  bio?: string;
  joinDate?: string | number;
  location?: string;
  avatarUrl?: string;
}

export interface UserAgenda {
  id: string;
  user: User;
  agenda: PredefinedAgenda;
  position: 'support' | 'oppose' | 'neutral';
  comment?: string;
  createdAt?: string | number;
  // convenience field returned by some endpoints or computed client-side
  matchedPromises?: number;
}

export interface PredefinedAgenda {
  id: string;
  title: string;
  description: string;
  category: Category;
}

export interface ManifestoPoint {
  id: string;
  title: string;
  description: string;
  category?: Category;
  status: 'not_started' | 'in_progress' | 'completed' | 'delayed';
  primaryLanguage?: string;
  supportedLanguages?: string[];
  sourceLinks?: string[];
}

export interface Manifesto {
  id: string;
  title: string;
  titleTranslations?: Record<string,string>;
  party: PoliticalParty | string;
  campaign?: { id: string; title?: string } | string;
  publishedDate?: string | number;
  summary?: string;
  summaryTranslations?: Record<string,string>;
  primaryLanguage?: string;
  supportedLanguages?: string[];
  categories?: Category[];
  points?: ManifestoPoint[];
  createdAt?: string | number;
  updatedAt?: string | number;
}