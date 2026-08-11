import { Contact } from '../types';

const STORAGE_KEY = 'cadastro_contatos_local_db_v1';

export const INITIAL_SAMPLE_CONTACTS: Contact[] = [
  {
    id: 'sample-1',
    name: 'Ana Clara Silva',
    email: 'ana.clara@techcorp.com.br',
    phone: '(11) 98765-4321',
    category: 'Trabalho',
    company: 'TechCorp Brasil',
    role: 'Gerente de Projetos',
    address: 'Av. Paulista, 1000 - São Paulo, SP',
    notes: 'Contato principal para projetos de inovação e tecnologia.',
    is_favorite: true,
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    created_at: new Date(Date.now() - 86400000 * 5).toISOString()
  },
  {
    id: 'sample-2',
    name: 'Lucas Mendes',
    email: 'lucas.mendes@email.com',
    phone: '(21) 99887-6655',
    category: 'Pessoal',
    company: 'Design Studio',
    role: 'UX Designer',
    address: 'Rio de Janeiro, RJ',
    notes: 'Amigo da faculdade. Atua com design de interfaces.',
    is_favorite: true,
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 'sample-3',
    name: 'Carlos Eduardo Oliveira',
    email: 'carlos.oliveira@solucoes.com',
    phone: '(31) 97112-3344',
    category: 'Cliente',
    company: 'Oliveira Soluções',
    role: 'Diretor Comercial',
    address: 'Belo Horizonte, MG',
    notes: 'Cliente chave para a conta de software corporativo.',
    is_favorite: false,
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'sample-4',
    name: 'Mariana Rocha',
    email: 'mariana.rocha@fornecedores.com.br',
    phone: '(41) 98844-2211',
    category: 'Fornecedor',
    company: 'Graftech Impressões',
    role: 'Atendimento',
    address: 'Curitiba, PR',
    notes: 'Fornecedora de materiais gráficos e impressões.',
    is_favorite: false,
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    created_at: new Date(Date.now() - 86400000 * 1).toISOString()
  }
];

export function getLocalContacts(): Contact[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SAMPLE_CONTACTS));
      return INITIAL_SAMPLE_CONTACTS;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading local contacts:', e);
    return INITIAL_SAMPLE_CONTACTS;
  }
}

export function saveLocalContacts(contacts: Contact[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
  } catch (e) {
    console.error('Error saving local contacts:', e);
  }
}

export function exportContactsToCSV(contacts: Contact[]): void {
  const headers = ['Nome', 'Email', 'Telefone', 'Categoria', 'Empresa', 'Cargo', 'Endereço', 'Observações', 'Favorito'];
  
  const rows = contacts.map(c => [
    `"${(c.name || '').replace(/"/g, '""')}"`,
    `"${(c.email || '').replace(/"/g, '""')}"`,
    `"${(c.phone || '').replace(/"/g, '""')}"`,
    `"${(c.category || 'Pessoal').replace(/"/g, '""')}"`,
    `"${(c.company || '').replace(/"/g, '""')}"`,
    `"${(c.role || '').replace(/"/g, '""')}"`,
    `"${(c.address || '').replace(/"/g, '""')}"`,
    `"${(c.notes || '').replace(/"/g, '""')}"`,
    c.is_favorite ? 'Sim' : 'Não'
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `contatos_exportados_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportContactToVCard(contact: Contact): void {
  const vcard = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${contact.name}`,
    contact.email ? `EMAIL:${contact.email}` : '',
    contact.phone ? `TEL:${contact.phone}` : '',
    contact.company ? `ORG:${contact.company}` : '',
    contact.role ? `TITLE:${contact.role}` : '',
    contact.address ? `ADR:;;${contact.address};;;;` : '',
    contact.notes ? `NOTE:${contact.notes}` : '',
    'END:VCARD'
  ].filter(Boolean).join('\r\n');

  const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${contact.name.toLowerCase().replace(/\s+/g, '_')}.vcf`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function formatPhoneNumber(value: string): string {
  // Simple Brazilian phone mask helper
  const digits = value.replace(/\D/g, '');
  if (digits.length <= 2) return digits ? `(${digits}` : '';
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

export function getCategoryBadgeColor(category: string): { bg: string; text: string; border: string } {
  switch (category) {
    case 'Trabalho':
      return { bg: 'bg-blue-50 text-blue-700', text: 'text-blue-700', border: 'border-blue-200' };
    case 'Cliente':
      return { bg: 'bg-emerald-50 text-emerald-700', text: 'text-emerald-700', border: 'border-emerald-200' };
    case 'Pessoal':
      return { bg: 'bg-purple-50 text-purple-700', text: 'text-purple-700', border: 'border-purple-200' };
    case 'Família':
      return { bg: 'bg-amber-50 text-amber-700', text: 'text-amber-700', border: 'border-amber-200' };
    case 'Fornecedor':
      return { bg: 'bg-indigo-50 text-indigo-700', text: 'text-indigo-700', border: 'border-indigo-200' };
    default:
      return { bg: 'bg-slate-100 text-slate-700', text: 'text-slate-700', border: 'border-slate-200' };
  }
}
