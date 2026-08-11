import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Contact } from '../types';

// Read configuration from Vite env or window fallback
const getSupabaseCredentials = () => {
  const url = import.meta.env.VITE_SUPABASE_URL || '';
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
  return { url, key };
};

let supabaseInstance: SupabaseClient | null = null;

export const getSupabaseClient = (): SupabaseClient | null => {
  const { url, key } = getSupabaseCredentials();
  
  if (!url || !key || url.includes('your-project') || key.includes('your-anon-key')) {
    return null;
  }

  if (!supabaseInstance) {
    try {
      supabaseInstance = createClient(url, key);
    } catch (err) {
      console.error('Error initializing Supabase client:', err);
      return null;
    }
  }

  return supabaseInstance;
};

export const isSupabaseConfigured = (): boolean => {
  const { url, key } = getSupabaseCredentials();
  return Boolean(
    url && 
    key && 
    !url.includes('your-project') && 
    !key.includes('your-anon-key') &&
    url.startsWith('https://')
  );
};

export const SUPABASE_SQL_SCRIPT = `-- Execute este script no SQL Editor do seu projeto Supabase para criar a tabela 'contacts'

CREATE TABLE IF NOT EXISTS public.contacts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    category TEXT DEFAULT 'Pessoal',
    company TEXT,
    role TEXT,
    address TEXT,
    notes TEXT,
    is_favorite BOOLEAN DEFAULT false,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Ativar Row Level Security (RLS)
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;

-- Criar política de acesso público para demonstração/uso sem login obrigatorio
-- (Você pode ajustar conforme suas regras de autenticação)
CREATE POLICY "Permitir todas as operacoes públicas em contacts" 
ON public.contacts 
FOR ALL 
USING (true) 
WITH CHECK (true);
`;

export async function testSupabaseConnection(): Promise<{ success: boolean; message: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { 
      success: false, 
      message: 'Credenciais do Supabase não configuradas no arquivo .env ou variáveis de ambiente.' 
    };
  }

  try {
    const { error } = await client.from('contacts').select('count', { count: 'exact', head: true });
    
    if (error) {
      if (error.code === '42P01') {
        return { 
          success: false, 
          message: 'Tabela "contacts" não encontrada no Supabase. Execute o script SQL para criá-la.' 
        };
      }
      return { success: false, message: `Erro ao conectar: ${error.message}` };
    }

    return { success: true, message: 'Conexão estabelecida com sucesso com a tabela contacts no Supabase!' };
  } catch (err: any) {
    return { success: false, message: err?.message || 'Falha na conexão com Supabase' };
  }
}

// Database API helper functions
export async function fetchSupabaseContacts(): Promise<Contact[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from('contacts')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      console.warn('Erro ao buscar contatos do Supabase:', error.message);
      return null;
    }

    return data as Contact[];
  } catch (err) {
    console.error('Falha ao buscar dados do Supabase:', err);
    return null;
  }
}

export async function insertSupabaseContact(contact: Omit<Contact, 'id' | 'created_at' | 'updated_at'>): Promise<Contact | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from('contacts')
      .insert([{
        name: contact.name,
        email: contact.email || '',
        phone: contact.phone || '',
        category: contact.category || 'Pessoal',
        company: contact.company || '',
        role: contact.role || '',
        address: contact.address || '',
        notes: contact.notes || '',
        is_favorite: contact.is_favorite || false,
        avatar_url: contact.avatar_url || '',
      }])
      .select()
      .single();

    if (error) {
      console.error('Erro ao inserir contato no Supabase:', error);
      throw new Error(error.message);
    }

    return data as Contact;
  } catch (err) {
    console.error('Falha ao inserir no Supabase:', err);
    throw err;
  }
}

export async function updateSupabaseContact(id: string, updates: Partial<Contact>): Promise<Contact | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const payload = {
      ...updates,
      updated_at: new Date().toISOString()
    };
    
    // Remove client-side temp id if present
    delete (payload as any).id;

    const { data, error } = await client
      .from('contacts')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Erro ao atualizar contato no Supabase:', error);
      throw new Error(error.message);
    }

    return data as Contact;
  } catch (err) {
    console.error('Falha ao atualizar no Supabase:', err);
    throw err;
  }
}

export async function deleteSupabaseContact(id: string): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    const { error } = await client
      .from('contacts')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Erro ao excluir contato no Supabase:', error);
      return false;
    }

    return true;
  } catch (err) {
    console.error('Falha ao deletar do Supabase:', err);
    return false;
  }
}
