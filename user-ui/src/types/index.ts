// Local types for User UI
export interface PoliticalParty {
  id: string;
  name: string;
  symbol: string;
  description: string;
  foundedYear: number;
  state?: string;
  categories?: Category[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  type: 'issue' | 'sector' | 'public_need' | 'other';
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
}

export interface UserAgenda {
  id: string;
  user: User;
  agenda: PredefinedAgenda;
  position: 'support' | 'oppose' | 'neutral';
  comment?: string;
}

export interface PredefinedAgenda {
  id: string;
  title: string;
  description: string;
  category: Category;
}