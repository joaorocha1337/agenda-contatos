import React from 'react';
import { Star, Phone, Mail, Building, MapPin, MoreVertical, Edit2, Trash2, ExternalLink, MessageCircle } from 'lucide-react';
import { Contact, ViewMode } from '../types';
import { getCategoryBadgeColor } from '../utils/storage';

interface ContactCardProps {
  contact: Contact;
  viewMode: ViewMode;
  onSelect: (contact: Contact) => void;
  onEdit: (contact: Contact) => void;
  onDelete: (contact: Contact) => void;
  onToggleFavorite: (contact: Contact) => void;
}

export const ContactCard: React.FC<ContactCardProps> = ({
  contact,
  viewMode,
  onSelect,
  onEdit,
  onDelete,
  onToggleFavorite,
}) => {
  const badgeStyle = getCategoryBadgeColor(contact.category);

  // Generate initials for fallback avatar
  const getInitials = (name: string) => {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  // WhatsApp formatted link
  const cleanPhone = contact.phone ? contact.phone.replace(/\D/g, '') : '';
  const waLink = cleanPhone ? `https://wa.me/55${cleanPhone}` : '';

  if (viewMode === 'list') {
    return (
      <div 
        className="bg-white rounded-xl border border-slate-200 hover:border-slate-300 p-3.5 sm:p-4 shadow-2xs hover:shadow-xs transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
        id={`contact-list-item-${contact.id}`}
      >
        {/* Left Info Section */}
        <div 
          className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
          onClick={() => onSelect(contact)}
        >
          {/* Avatar */}
          {contact.avatar_url ? (
            <img
              src={contact.avatar_url}
              alt={contact.name}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full object-cover border border-slate-200 shrink-0"
              onError={(e) => {
                // Fallback to initials if image fails to load
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold flex items-center justify-center shrink-0 text-sm shadow-2xs">
              {getInitials(contact.name)}
            </div>
          )}

          {/* Contact Main Info */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate text-sm sm:text-base">
                {contact.name}
              </h3>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${badgeStyle.bg} ${badgeStyle.border}`}>
                {contact.category}
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 flex-wrap">
              {contact.company && (
                <span className="flex items-center gap-1 truncate max-w-[150px]">
                  <Building className="w-3 h-3 text-slate-400" />
                  {contact.company}
                </span>
              )}
              {contact.email && (
                <span className="flex items-center gap-1 truncate max-w-[180px]">
                  <Mail className="w-3 h-3 text-slate-400" />
                  {contact.email}
                </span>
              )}
              {contact.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="w-3 h-3 text-slate-400" />
                  {contact.phone}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-end gap-1.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0">
          
          {/* WhatsApp Direct Action */}
          {cleanPhone && (
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-1.5 rounded-lg text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors"
              title="Abrir WhatsApp"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
          )}

          {/* Mail Action */}
          {contact.email && (
            <a
              href={`mailto:${contact.email}`}
              onClick={(e) => e.stopPropagation()}
              className="p-1.5 rounded-lg text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors"
              title="Enviar e-mail"
            >
              <Mail className="w-4 h-4" />
            </a>
          )}

          {/* Favorite Toggle */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(contact);
            }}
            id={`toggle-fav-btn-${contact.id}`}
            className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            title={contact.is_favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          >
            <Star className={`w-4 h-4 ${contact.is_favorite ? 'fill-amber-400 text-amber-500' : 'text-slate-400 hover:text-amber-500'}`} />
          </button>

          {/* Edit Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(contact);
            }}
            id={`edit-contact-btn-${contact.id}`}
            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Editar contato"
          >
            <Edit2 className="w-4 h-4" />
          </button>

          {/* Delete Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(contact);
            }}
            id={`delete-contact-btn-${contact.id}`}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            title="Excluir contato"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // Grid View Mode Layout
  return (
    <div 
      className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 p-5 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group relative"
      id={`contact-card-${contact.id}`}
    >
      {/* Top Header Row */}
      <div className="flex items-start justify-between gap-2">
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${badgeStyle.bg} ${badgeStyle.border}`}>
          {contact.category}
        </span>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(contact);
          }}
          id={`toggle-fav-card-${contact.id}`}
          className="p-1.5 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
          title={contact.is_favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
        >
          <Star className={`w-4 h-4 ${contact.is_favorite ? 'fill-amber-400 text-amber-500' : 'text-slate-300 hover:text-amber-400'}`} />
        </button>
      </div>

      {/* Main Avatar & Contact Info (clickable) */}
      <div 
        className="mt-3 cursor-pointer"
        onClick={() => onSelect(contact)}
      >
        <div className="flex items-center gap-3">
          {contact.avatar_url ? (
            <img
              src={contact.avatar_url}
              alt={contact.name}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0 shadow-2xs"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold flex items-center justify-center shrink-0 text-base shadow-2xs">
              {getInitials(contact.name)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate text-base">
              {contact.name}
            </h3>
            {contact.role && (
              <p className="text-xs text-slate-500 truncate">{contact.role}</p>
            )}
            {contact.company && (
              <p className="text-xs font-medium text-slate-700 truncate flex items-center gap-1 mt-0.5">
                <Building className="w-3 h-3 text-slate-400 shrink-0" />
                {contact.company}
              </p>
            )}
          </div>
        </div>

        {/* Additional Contact Details */}
        <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
          {contact.phone && (
            <div className="flex items-center gap-2 truncate">
              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{contact.phone}</span>
            </div>
          )}

          {contact.email && (
            <div className="flex items-center gap-2 truncate">
              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{contact.email}</span>
            </div>
          )}

          {contact.address && (
            <div className="flex items-center gap-2 truncate text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{contact.address}</span>
            </div>
          )}
        </div>
      </div>

      {/* Footer Quick Action Bar */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
        
        <div className="flex items-center gap-1.5">
          {cleanPhone && (
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="px-2.5 py-1 rounded-lg text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors flex items-center gap-1"
            >
              <MessageCircle className="w-3 h-3" />
              <span>Whats</span>
            </a>
          )}

          {contact.email && (
            <a
              href={`mailto:${contact.email}`}
              onClick={(e) => e.stopPropagation()}
              className="px-2.5 py-1 rounded-lg text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors flex items-center gap-1"
            >
              <Mail className="w-3 h-3" />
              <span>Email</span>
            </a>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onEdit(contact)}
            id={`grid-edit-btn-${contact.id}`}
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Editar contato"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          
          <button
            onClick={() => onDelete(contact)}
            id={`grid-delete-btn-${contact.id}`}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            title="Excluir contato"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </div>
  );
};
