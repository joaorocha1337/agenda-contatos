import React, { useState } from 'react';
import { X, Database, CheckCircle2, AlertTriangle, Copy, Check, Terminal, ExternalLink, RefreshCw } from 'lucide-react';
import { SupabaseStatus } from '../types';
import { SUPABASE_SQL_SCRIPT, testSupabaseConnection } from '../lib/supabase';

interface SupabaseInfoModalProps {
  isOpen: boolean;
  status: SupabaseStatus;
  onClose: () => void;
  onRefreshConnection: () => Promise<void>;
}

export const SupabaseInfoModal: React.FC<SupabaseInfoModalProps> = ({
  isOpen,
  status,
  onClose,
  onRefreshConnection,
}) => {
  const [copiedSql, setCopiedSql] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  if (!isOpen) return null;

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCRIPT);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const handleRunTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    const result = await testSupabaseConnection();
    setTestResult(result);
    setIsTesting(false);
    await onRefreshConnection();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Integração com Supabase</h2>
              <p className="text-xs text-slate-500">Banco de Dados Relacional PostgreSQL em Tempo Real</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Banner */}
        <div className={`mt-4 p-3.5 rounded-xl border flex items-start gap-3 text-xs ${
          status === 'connected'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : 'bg-amber-50 border-amber-200 text-amber-900'
        }`}>
          {status === 'connected' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1">
            <span className="font-bold text-sm block">
              {status === 'connected' ? 'Supabase Conectado e Ativo!' : 'Configuração do Supabase Necessária'}
            </span>
            <p>
              {status === 'connected'
                ? 'Seus contatos estão sendo sincronizados e salvos diretamente no banco de dados do Supabase.'
                : 'O aplicativo está rodando em Modo Local (salvando no navegador). Siga o passo a passo abaixo para conectar ao seu projeto Supabase.'}
            </p>
          </div>
        </div>

        {/* Action Button: Test Connection */}
        <div className="mt-4 flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-200">
          <div className="text-xs">
            <span className="font-semibold text-slate-800 block">Testar Status da Conexão</span>
            <span className="text-slate-500 text-[11px]">Verifica se as variáveis e a tabela contacts existem</span>
          </div>
          <button
            onClick={handleRunTest}
            disabled={isTesting}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-700 bg-white hover:bg-indigo-50 border border-slate-300 transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
            <span>{isTesting ? 'Testando...' : 'Testar Conexão'}</span>
          </button>
        </div>

        {testResult && (
          <div className={`mt-2 p-2.5 rounded-lg text-xs font-medium border ${
            testResult.success ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}>
            {testResult.message}
          </div>
        )}

        {/* Instructions Steps */}
        <div className="mt-5 space-y-4 text-xs">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
            <Terminal className="w-4 h-4 text-indigo-600" />
            <span>Passo a Passo de Configuração:</span>
          </h3>

          <ol className="space-y-3 list-decimal list-inside text-slate-700">
            <li className="pl-1">
              <span className="font-semibold text-slate-900">Acesse o Supabase Dashboard</span>
              <p className="pl-5 text-slate-500 text-[11px] mt-0.5">
                Crie ou selecione seu projeto em{' '}
                <a
                  href="https://supabase.com/dashboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 underline font-semibold inline-flex items-center gap-0.5"
                >
                  supabase.com <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </p>
            </li>

            <li className="pl-1">
              <span className="font-semibold text-slate-900">Crie a Tabela 'contacts'</span>
              <p className="pl-5 text-slate-500 text-[11px] mt-0.5">
                No menu lateral do Supabase, acesse <strong>SQL Editor</strong> e execute o script abaixo:
              </p>

              {/* SQL Code Block with Copy Button */}
              <div className="mt-2 ml-5 relative rounded-xl bg-slate-900 text-slate-200 p-3 font-mono text-[11px] overflow-x-auto border border-slate-800">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                  <span className="text-[10px] text-slate-400 font-sans font-semibold">SQL Editor Script</span>
                  <button
                    onClick={handleCopySql}
                    className="flex items-center gap-1 text-[10px] px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 font-sans transition-colors cursor-pointer"
                  >
                    {copiedSql ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400 font-semibold">Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copiar SQL</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="text-slate-300 whitespace-pre-wrap">{SUPABASE_SQL_SCRIPT}</pre>
              </div>
            </li>

            <li className="pl-1">
              <span className="font-semibold text-slate-900">Adicione as Variáveis de Ambiente</span>
              <p className="pl-5 text-slate-500 text-[11px] mt-0.5">
                Obtenha a <code>Project URL</code> e a <code>anon public key</code> em <strong>Project Settings &gt; API</strong> no Supabase e adicione ao seu arquivo <code>.env</code>:
              </p>
              <div className="mt-2 ml-5 p-2.5 rounded-lg bg-slate-100 border border-slate-200 font-mono text-[11px] text-slate-800">
                VITE_SUPABASE_URL="https://seu-projeto.supabase.co"<br />
                VITE_SUPABASE_ANON_KEY="sua-chave-anonima"
              </div>
            </li>
          </ol>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-3 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer shadow-sm shadow-indigo-200"
          >
            Entendido
          </button>
        </div>

      </div>
    </div>
  );
};
