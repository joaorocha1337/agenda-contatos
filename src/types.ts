export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  category: 'Trabalho' | 'Pessoal' | 'Família' | 'Cliente' | 'Fornecedor' | 'Outro';
  company?: string;
  role?: string;
  address?: string;
  notes?: string;
  is_favorite: boolean;
  avatar_url?: string;
  created_at?: string;
  updated_at?: string;
}

export type CategoryType = 'Todos' | 'Favoritos' | 'Trabalho' | 'Pessoal' | 'Família' | 'Cliente' | 'Fornecedor' | 'Outro';

export type SortOption = 'name_asc' | 'name_desc' | 'date_desc' | 'date_asc';

export type ViewMode = 'grid' | 'list';

export interface FilterState {
  searchQuery: string;
  category: CategoryType;
  sortBy: SortOption;
}

export type SupabaseStatus = 'checking' | 'connected' | 'not_configured' | 'error';
