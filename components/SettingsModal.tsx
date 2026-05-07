import React from 'react';
import { X, Sliders, Type, Trash2, CheckCircle2 } from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsModalProps {
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  onClose: () => void;
  onClearHistory: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ settings, onUpdateSettings, onClose, onClearHistory }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <header className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
              <Sliders size={20} />
            </div>
            <h2 className="font-bold text-slate-800 text-lg">Diagnostics Settings</h2>
          </div>
          <button onClick={onClose} title="Close settings" aria-label="Close settings" className="p-2 hover:bg-slate-200 rounded-xl transition-colors text-slate-400">
            <X size={20} />
          </button>
        </header>

        <div className="p-6 space-y-8 overflow-y-auto max-h-[70vh] custom-scrollbar">
          {/* Response Style */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase tracking-widest">
              <Type size={14} /> AI Response Strategy
            </div>
            <div className="grid grid-cols-2 gap-3">
              {(['concise', 'detailed'] as const).map(style => (
                <button
                  key={style}
                  onClick={() => onUpdateSettings({ ...settings, responseStyle: style })}
                  className={`p-4 rounded-2xl border-2 text-left transition-all ${
                    settings.responseStyle === style 
                      ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-md' 
                      : 'border-slate-100 hover:border-slate-200 text-slate-600'
                  }`}
                >
                  <div className="font-bold capitalize mb-1 flex items-center justify-between">
                    {style}
                    {settings.responseStyle === style && <CheckCircle2 size={16} />}
                  </div>
                  <div className="text-[10px] opacity-70">
                    {style === 'concise' ? 'Short bullet points' : 'Full explanations'}
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Medical Terms */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase tracking-widest">
              Terminology Depth
            </div>
            <div className="flex bg-slate-100 p-1.5 rounded-2xl">
              {(['layman', 'professional'] as const).map(term => (
                <button
                  key={term}
                  onClick={() => onUpdateSettings({ ...settings, medicalTerms: term })}
                  className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
                    settings.medicalTerms === term ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {term === 'layman' ? 'Simple' : 'Clinical'}
                </button>
              ))}
            </div>
          </section>

          {/* Font Size */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase tracking-widest">
              Interface Readability
            </div>
            <div className="grid grid-cols-3 gap-3">
              {(['sm', 'base', 'lg'] as const).map(size => (
                <button
                  key={size}
                  onClick={() => onUpdateSettings({ ...settings, fontSize: size })}
                  className={`py-3 rounded-2xl border-2 font-bold transition-all ${
                    settings.fontSize === size 
                      ? 'border-blue-600 bg-blue-50 text-blue-700' 
                      : 'border-slate-100 hover:border-slate-200 text-slate-600'
                  }`}
                >
                  {size === 'sm' ? 'Small' : size === 'base' ? 'Medium' : 'Large'}
                </button>
              ))}
            </div>
          </section>

          {/* Data Cleanup */}
          <section className="pt-4 border-t border-slate-100">
            <button 
              onClick={() => {
                if (confirm('This will clear all sessions from the Sidebar.\n\nYour full consultation history will still be permanently preserved in the Dashboard and cannot be deleted.\n\nProceed?')) onClearHistory();
              }}
              className="w-full flex items-center justify-center gap-2 p-4 text-red-500 hover:bg-red-50 rounded-2xl border-2 border-transparent hover:border-red-100 transition-all font-bold"
            >
              <Trash2 size={20} />
              Clear All Medical History
            </button>
          </section>
        </div>

        <footer className="p-6 bg-slate-50/50 border-t border-slate-100 flex justify-end">
          <button 
            onClick={onClose}
            className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 active:scale-95 transition-all"
          >
            Apply Changes
          </button>
        </footer>
      </div>
    </div>
  );
};

export default SettingsModal;
