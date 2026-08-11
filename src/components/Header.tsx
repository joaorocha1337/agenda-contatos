import React from 'react';
import { UserPlus, Database, CheckCircle2, AlertTriangle, Download, Sparkles } from 'lucide-react';
import { SupabaseStatus } from '../types';

interface HeaderProps {
  supabaseStatus: SupabaseStatus;
  totalContacts: number;
  favoritesCount: number;
  onOpenNewContactModal: () => void;
  onOpenSupabaseModal: () => void;
  onExportCSV: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  supabaseStatus,
  totalContacts,
  favoritesCount,
  onOpenNewContactModal,
  onOpenSupabaseModal,
  onExportCSV,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Title & Tagline */}
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-md shadow-indigo-200">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  Cadastro de Contatos
                </h1>
                <p className="text-xs sm:text-sm text-slate-500">
                  Gerencie sua rede com integração em tempo real ao Supabase
                </p>
              </div>
            </div>
          </div>

          {/* Controls & Status Actions */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            
            {/* Supabase Status Button/Pill */}
            <button
              onClick={onOpenSupabaseModal}
              id="supabase-status-pill"
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 border cursor-pointer ${
                supabaseStatus === 'connected'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  : supabaseStatus === 'checking'
                  ? 'bg-slate-100 text-slate-600 border-slate-200 animate-pulse'
                  : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
              }`}
              title="Clique para ver detalhes do banco de dados Supabase"
            >
              <Database className="w-3.5 h-3.5" />
              <span className="truncate">
                {supabaseStatus === 'connected' && 'Supabase Conectado'}
                {supabaseStatus === 'checking' && 'Verificando Supabase...'}
                {supabaseStatus === 'not_configured' && 'Configurar Supabase'}
                {supabaseStatus === 'error' && 'Erro no Supabase'}
              </span>
              {supabaseStatus === 'connected' ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              )}
            </button>

            {/* Export CSV Button */}
            <button
              onClick={onExportCSV}
              id="export-csv-btn"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer"
              title="Exportar contatos para CSV"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Exportar</span>
            </button>

            {/* Add Contact Primary Button */}
            <button
              onClick={onOpenNewContactModal}
              id="add-new-contact-btn"
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm shadow-indigo-200 transition-all cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
            >
              <UserPlus className="w-4 h-4" />
              <span>Novo Contato</span>
            </button>
          </div>

        </div>

        {/* Quick Stats Summary Banner */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-900">{totalContacts}</span>
            <span>{totalContacts === 1 ? 'contato cadastrado' : 'contatos cadastrados'}</span>
          </div>
          <span className="text-slate-300">•</span>
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-amber-600">{favoritesCount}</span>
            <span>{favoritesCount === 1 ? 'favorito' : 'favoritos'}</span>
          </div>
          <span className="text-slate-300">•</span>
          <div className="flex items-center gap-1 text-slate-500">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span>Suporte a VCard e exportação CSV</span>
          </div>
        </div>

      </div>
    </header>
  );
};
