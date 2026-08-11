import React, { useState } from 'react';
import { X, Phone, Mail, Building, MapPin, Star, MessageCircle, Download, Edit2, Trash2, Copy, Check, Calendar, FileText } from 'lucide-react';
import { Contact } from '../types';
import { exportContactToVCard, getCategoryBadgeColor } from '../utils/storage';

interface ContactDetailModalProps {
  contact: Contact | null;
  onClose: () => void;
  onEdit: (contact: Contact) => void;
  onDelete: (contact: Contact) => void;
  onToggleFavorite: (contact: Contact) => void;
}

export const ContactDetailModal: React.FC<ContactDetailModalProps> = ({
  contact,
  onClose,
  onEdit,
  onDelete,
  onToggleFavorite,
}) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!contact) return null;

  const badgeStyle = getCategoryBadgeColor(contact.category);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const getInitials = (name: string) => {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const cleanPhone = contact.phone ? contact.phone.replace(/\D/g, '') : '';
  const waLink = cleanPhone ? `https://wa.me/55${cleanPhone}` : '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
        
        {/* Top Header Controls */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${badgeStyle.bg} ${badgeStyle.border}`}>
            {contact.category}
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleFavorite(contact)}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors cursor-pointer"
              title={contact.is_favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
            >
              <Star className={`w-5 h-5 ${contact.is_favorite ? 'fill-amber-400 text-amber-500' : 'text-slate-300 hover:text-amber-400'}`} />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Contact Main Header */}
        <div className="flex flex-col items-center text-center mt-4">
          {contact.avatar_url ? (
            <img
              src={contact.avatar_url}
              alt={contact.name}
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-full object-cover border-2 border-indigo-100 shadow-md mb-3"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold flex items-center justify-center text-2xl shadow-md mb-3">
              {getInitials(contact.name)}
            </div>
          )}

          <h2 className="text-xl font-bold text-slate-900">{contact.name}</h2>
          
          {contact.role && (
            <p className="text-xs text-slate-500 mt-0.5">{contact.role}</p>
          )}
          
          {contact.company && (
            <p className="text-xs font-semibold text-indigo-600 flex items-center justify-center gap-1 mt-1">
              <Building className="w-3.5 h-3.5" />
              {contact.company}
            </p>
          )}
        </div>

        {/* Quick Communication Buttons */}
        <div className="grid grid-cols-3 gap-2 mt-5">
          {cleanPhone ? (
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors cursor-pointer text-xs font-medium"
            >
              <MessageCircle className="w-5 h-5 mb-1" />
              <span>WhatsApp</span>
            </a>
          ) : (
            <div className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-slate-50 text-slate-300 border border-slate-100 text-xs font-medium cursor-not-allowed">
              <MessageCircle className="w-5 h-5 mb-1" />
              <span>WhatsApp</span>
            </div>
          )}

          {contact.phone ? (
            <a
              href={`tel:${cleanPhone}`}
              className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition-colors cursor-pointer text-xs font-medium"
            >
              <Phone className="w-5 h-5 mb-1" />
              <span>Ligar</span>
            </a>
          ) : (
            <div className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-slate-50 text-slate-300 border border-slate-100 text-xs font-medium cursor-not-allowed">
              <Phone className="w-5 h-5 mb-1" />
              <span>Ligar</span>
            </div>
          )}

          {contact.email ? (
            <a
              href={`mailto:${contact.email}`}
              className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 transition-colors cursor-pointer text-xs font-medium"
            >
              <Mail className="w-5 h-5 mb-1" />
              <span>E-mail</span>
            </a>
          ) : (
            <div className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-slate-50 text-slate-300 border border-slate-100 text-xs font-medium cursor-not-allowed">
              <Mail className="w-5 h-5 mb-1" />
              <span>E-mail</span>
            </div>
          )}
        </div>

        {/* Detailed Info List */}
        <div className="mt-5 space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-xs text-slate-700">
          
          {/* Telefone com botão copiar */}
          {contact.phone && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-400" />
                <div>
                  <span className="block text-[10px] text-slate-400 uppercase font-bold">Telefone</span>
                  <span className="font-semibold text-slate-800">{contact.phone}</span>
                </div>
              </div>
              <button
                onClick={() => handleCopy(contact.phone, 'phone')}
                className="p-1.5 rounded-md hover:bg-slate-200 text-slate-500 transition-colors cursor-pointer flex items-center gap-1 text-[10px]"
                title="Copiar telefone"
              >
                {copiedField === 'phone' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600 font-semibold">Copiado</span>
                  </>
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          )}

          {/* Email com botão copiar */}
          {contact.email && (
            <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400" />
                <div>
                  <span className="block text-[10px] text-slate-400 uppercase font-bold">E-mail</span>
                  <span className="font-semibold text-slate-800 break-all">{contact.email}</span>
                </div>
              </div>
              <button
                onClick={() => handleCopy(contact.email, 'email')}
                className="p-1.5 rounded-md hover:bg-slate-200 text-slate-500 transition-colors cursor-pointer flex items-center gap-1 text-[10px]"
                title="Copiar e-mail"
              >
                {copiedField === 'email' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600 font-semibold">Copiado</span>
                  </>
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          )}

          {/* Endereço */}
          {contact.address && (
            <div className="flex items-center gap-2 pt-2 border-t border-slate-200/60">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <span className="block text-[10px] text-slate-400 uppercase font-bold">Endereço</span>
                <span className="text-slate-800">{contact.address}</span>
              </div>
            </div>
          )}

          {/* Observações */}
          {contact.notes && (
            <div className="pt-2 border-t border-slate-200/60">
              <span className="block text-[10px] text-slate-400 uppercase font-bold mb-1 flex items-center gap-1">
                <FileText className="w-3 h-3" />
                Observações
              </span>
              <p className="text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200 whitespace-pre-wrap leading-relaxed">
                {contact.notes}
              </p>
            </div>
          )}

          {/* Data de Cadastro */}
          {contact.created_at && (
            <div className="flex items-center gap-1.5 pt-2 border-t border-slate-200/60 text-[10px] text-slate-400">
              <Calendar className="w-3 h-3" />
              <span>Cadastrado em {new Date(contact.created_at).toLocaleDateString('pt-BR')}</span>
            </div>
          )}

        </div>

        {/* Footer Action Bar */}
        <div className="mt-5 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => exportContactToVCard(contact)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Baixar vCard</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onEdit(contact);
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Editar</span>
            </button>

            <button
              onClick={() => {
                onClose();
                onDelete(contact);
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Excluir</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
