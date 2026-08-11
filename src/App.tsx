import React, { useState, useEffect, useMemo } from 'react';
import { 
  Contact, 
  CategoryType, 
  FilterState, 
  ViewMode, 
  SupabaseStatus 
} from './types';
import { 
  testSupabaseConnection, 
  fetchSupabaseContacts, 
  insertSupabaseContact, 
  updateSupabaseContact, 
  deleteSupabaseContact 
} from './lib/supabase';
import { 
  getLocalContacts, 
  saveLocalContacts, 
  exportContactsToCSV 
} from './utils/storage';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { ContactCard } from './components/ContactCard';
import { ContactFormModal } from './components/ContactFormModal';
import { ContactDetailModal } from './components/ContactDetailModal';
import { SupabaseInfoModal } from './components/SupabaseInfoModal';
import { Users, UserX, Plus, CheckCircle2, AlertCircle } from 'lucide-react';

const CATEGORIES_LIST: CategoryType[] = [
  'Todos', 
  'Favoritos', 
  'Trabalho', 
  'Pessoal', 
  'Família', 
  'Cliente', 
  'Fornecedor', 
  'Outro'
];

export default function App() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [supabaseStatus, setSupabaseStatus] = useState<SupabaseStatus>('checking');
  
  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);

  // View state
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    category: 'Todos',
    sortBy: 'name_asc',
  });

  // Notification Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Initial load and Supabase connection test
  const initializeContacts = async () => {
    setSupabaseStatus('checking');
    const connTest = await testSupabaseConnection();

    if (connTest.success) {
      setSupabaseStatus('connected');
      const supabaseData = await fetchSupabaseContacts();
      if (supabaseData && supabaseData.length > 0) {
        setContacts(supabaseData);
        saveLocalContacts(supabaseData);
      } else {
        // Fallback or seed local
        const localData = getLocalContacts();
        setContacts(localData);
      }
    } else {
      setSupabaseStatus('not_configured');
      const localData = getLocalContacts();
      setContacts(localData);
    }
  };

  useEffect(() => {
    initializeContacts();
  }, []);

  // Save changes handler (Add or Edit)
  const handleSaveContact = async (
    contactData: Omit<Contact, 'id' | 'created_at' | 'updated_at'>, 
    existingId?: string
  ) => {
    try {
      if (existingId) {
        // EDIT Mode
        let updated: Contact | null = null;

        if (supabaseStatus === 'connected') {
          updated = await updateSupabaseContact(existingId, contactData);
        }

        const newContactsList = contacts.map(c => {
          if (c.id === existingId) {
            return updated || { ...c, ...contactData, updated_at: new Date().toISOString() };
          }
          return c;
        });

        setContacts(newContactsList);
        saveLocalContacts(newContactsList);
        showToast('Contato atualizado com sucesso!');
      } else {
        // ADD Mode
        let newContactObj: Contact;

        if (supabaseStatus === 'connected') {
          const inserted = await insertSupabaseContact(contactData);
          if (inserted) {
            newContactObj = inserted;
          } else {
            newContactObj = {
              id: 'local-' + Date.now(),
              ...contactData,
              created_at: new Date().toISOString(),
            };
          }
        } else {
          newContactObj = {
            id: 'local-' + Date.now(),
            ...contactData,
            created_at: new Date().toISOString(),
          };
        }

        const newContactsList = [newContactObj, ...contacts];
        setContacts(newContactsList);
        saveLocalContacts(newContactsList);
        showToast('Novo contato cadastrado com sucesso!');
      }
    } catch (err: any) {
      console.error('Erro ao salvar contato:', err);
      showToast(err?.message || 'Ocorreu um erro ao salvar o contato.', 'error');
      throw err;
    }
  };

  // Delete contact handler
  const handleDeleteContact = async (contact: Contact) => {
    if (!window.confirm(`Tem certeza que deseja excluir o contato "${contact.name}"?`)) {
      return;
    }

    try {
      if (supabaseStatus === 'connected') {
        await deleteSupabaseContact(contact.id);
      }

      const filtered = contacts.filter(c => c.id !== contact.id);
      setContacts(filtered);
      saveLocalContacts(filtered);

      if (selectedContact?.id === contact.id) {
        setSelectedContact(null);
      }

      showToast('Contato excluído com sucesso.');
    } catch (err) {
      showToast('Erro ao excluir o contato.', 'error');
    }
  };

  // Toggle favorite handler
  const handleToggleFavorite = async (contact: Contact) => {
    const updatedStatus = !contact.is_favorite;

    if (supabaseStatus === 'connected') {
      try {
        await updateSupabaseContact(contact.id, { is_favorite: updatedStatus });
      } catch (err) {
        console.error('Erro ao atualizar favorito no Supabase:', err);
      }
    }

    const updatedList = contacts.map(c => 
      c.id === contact.id ? { ...c, is_favorite: updatedStatus } : c
    );

    setContacts(updatedList);
    saveLocalContacts(updatedList);

    if (selectedContact?.id === contact.id) {
      setSelectedContact({ ...selectedContact, is_favorite: updatedStatus });
    }

    showToast(
      updatedStatus 
        ? `"${contact.name}" adicionado aos favoritos!` 
        : `"${contact.name}" removido dos favoritos.`
    );
  };

  // Filter and Sort contacts
  const filteredContacts = useMemo(() => {
    return contacts.filter(contact => {
      // Category filter
      if (filters.category === 'Favoritos') {
        if (!contact.is_favorite) return false;
      } else if (filters.category !== 'Todos') {
        if (contact.category !== filters.category) return false;
      }

      // Search query filter
      if (filters.searchQuery.trim()) {
        const query = filters.searchQuery.toLowerCase().trim();
        const nameMatch = (contact.name || '').toLowerCase().includes(query);
        const emailMatch = (contact.email || '').toLowerCase().includes(query);
        const phoneMatch = (contact.phone || '').includes(query);
        const companyMatch = (contact.company || '').toLowerCase().includes(query);
        const roleMatch = (contact.role || '').toLowerCase().includes(query);
        const notesMatch = (contact.notes || '').toLowerCase().includes(query);

        if (!nameMatch && !emailMatch && !phoneMatch && !companyMatch && !roleMatch && !notesMatch) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      switch (filters.sortBy) {
        case 'name_asc':
          return a.name.localeCompare(b.name, 'pt-BR');
        case 'name_desc':
          return b.name.localeCompare(a.name, 'pt-BR');
        case 'date_desc':
          return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
        case 'date_asc':
          return new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
        default:
          return 0;
      }
    });
  }, [contacts, filters]);

  const favoritesCount = useMemo(() => {
    return contacts.filter(c => c.is_favorite).length;
  }, [contacts]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-bounce">
          <div className={`flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold ${
            toast.type === 'success' 
              ? 'bg-slate-900 text-white border-slate-800' 
              : 'bg-rose-600 text-white border-rose-700'
          }`}>
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 text-white" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Header Bar */}
      <Header
        supabaseStatus={supabaseStatus}
        totalContacts={contacts.length}
        favoritesCount={favoritesCount}
        onOpenNewContactModal={() => {
          setEditingContact(null);
          setIsFormModalOpen(true);
        }}
        onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
        onExportCSV={() => exportContactsToCSV(filteredContacts)}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full space-y-5">
        
        {/* Search & Category Filter Controls */}
        <FilterBar
          filters={filters}
          viewMode={viewMode}
          onFilterChange={(newFilters) => setFilters(prev => ({ ...prev, ...newFilters }))}
          onViewModeChange={setViewMode}
          categories={CATEGORIES_LIST}
        />

        {/* Contact List / Grid Display */}
        {filteredContacts.length > 0 ? (
          <div className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
              : 'space-y-3'
          }>
            {filteredContacts.map(contact => (
              <ContactCard
                key={contact.id}
                contact={contact}
                viewMode={viewMode}
                onSelect={setSelectedContact}
                onEdit={(c) => {
                  setEditingContact(c);
                  setIsFormModalOpen(true);
                }}
                onDelete={handleDeleteContact}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center max-w-md mx-auto mt-8 shadow-2xs">
            <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
              {filters.searchQuery || filters.category !== 'Todos' ? (
                <UserX className="w-7 h-7" />
              ) : (
                <Users className="w-7 h-7" />
              )}
            </div>
            
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {filters.searchQuery || filters.category !== 'Todos'
                ? 'Nenhum contato encontrado'
                : 'Sua lista de contatos está vazia'}
            </h3>
            
            <p className="text-xs text-slate-500 mb-5 leading-relaxed">
              {filters.searchQuery || filters.category !== 'Todos'
                ? 'Tente ajustar os termos de busca ou filtros selecionados.'
                : 'Comece adicionando novos contatos para organizar sua rede de forma rápida.'}
            </p>

            {filters.searchQuery || filters.category !== 'Todos' ? (
              <button
                onClick={() => setFilters({ searchQuery: '', category: 'Todos', sortBy: 'name_asc' })}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Limpar Filtros
              </button>
            ) : (
              <button
                onClick={() => {
                  setEditingContact(null);
                  setIsFormModalOpen(true);
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-sm shadow-indigo-200"
              >
                <Plus className="w-4 h-4" />
                <span>Cadastrar Primeiro Contato</span>
              </button>
            )}
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 mt-10">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-slate-400">
          Cadastro de Contatos • Integração com Supabase PostgreSQL
        </div>
      </footer>

      {/* Modals */}
      <ContactFormModal
        isOpen={isFormModalOpen}
        initialData={editingContact}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingContact(null);
        }}
        onSave={handleSaveContact}
      />

      <ContactDetailModal
        contact={selectedContact}
        onClose={() => setSelectedContact(null)}
        onEdit={(c) => {
          setSelectedContact(null);
          setEditingContact(c);
          setIsFormModalOpen(true);
        }}
        onDelete={handleDeleteContact}
        onToggleFavorite={handleToggleFavorite}
      />

      <SupabaseInfoModal
        isOpen={isSupabaseModalOpen}
        status={supabaseStatus}
        onClose={() => setIsSupabaseModalOpen(false)}
        onRefreshConnection={initializeContacts}
      />

    </div>
  );
}
