import React from 'react';
import { Plus, MessageSquare, Heart, Settings, LogOut, ChevronLeft, ChevronRight, LayoutDashboard, Pill, FileText, MapPin } from 'lucide-react';
import { ChatSession, Language } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onOpenSettings: () => void;
  viewMode: 'chat' | 'dashboard' | 'medicine' | 'prescription' | 'nearby';
  onSetViewMode: (mode: 'chat' | 'dashboard' | 'medicine' | 'prescription' | 'nearby') => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  sessions,
  currentSessionId,
  onSelectSession,
  onNewChat,
  isOpen,
  setIsOpen,
  language,
  onLanguageChange,
  onOpenSettings,
  viewMode,
  onSetViewMode
}) => {
  const { logout } = useAuth();

  const navItems = [
    { mode: 'dashboard' as const, icon: LayoutDashboard, label: 'Dashboard', color: 'blue' },
    { mode: 'medicine' as const, icon: Pill, label: 'Medicine Info', color: 'blue' },
    { mode: 'prescription' as const, icon: FileText, label: 'Read Prescription', color: 'emerald' },
    { mode: 'nearby' as const, icon: MapPin, label: 'Nearby Doctors', color: 'blue' },
  ];

  return (
    <aside className={`fixed inset-y-0 left-0 z-50 transition-all duration-300 transform ${isOpen ? 'w-64 translate-x-0' : 'w-0 -translate-x-full md:w-20 md:translate-x-0'} bg-slate-950 text-white flex flex-col shadow-2xl`}>
      <div className="p-4 flex items-center justify-between border-b border-slate-800/50">
        <div className={`flex items-center gap-2 overflow-hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 md:hidden'}`}>
          <div className="p-1.5 bg-blue-600 rounded-lg shadow-lg shadow-blue-500/20">
            <Heart size={20} className="text-white fill-white" />
          </div>
          <span className="font-bold text-xl tracking-tight">Heal AI</span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 hover:bg-slate-800/50 rounded-lg transition-colors text-slate-400 hover:text-white"
        >
          {isOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} className="hidden md:block" />}
        </button>
      </div>

      <div className="p-4 space-y-4">
        <button
          onClick={onNewChat}
          className={`flex items-center justify-center gap-2 w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 rounded-xl transition-all font-semibold shadow-lg shadow-blue-600/20 active:scale-95 ${!isOpen && 'md:px-2 md:py-3'}`}
        >
          <Plus size={20} className="text-white" />
          {isOpen && <span>New Diagnosis</span>}
        </button>

        <div className="space-y-1">
          {navItems.map(({ mode, icon: Icon, label, color }) => (
            <button
              key={mode}
              onClick={() => onSetViewMode(mode)}
              className={`flex items-center gap-3 w-full p-3 rounded-xl transition-all group ${viewMode === mode
                ? color === 'emerald' 
                  ? 'bg-emerald-600/10 text-emerald-400 border border-emerald-500/20' 
                  : 'bg-blue-600/10 text-blue-400 border border-blue-500/20'
                : 'text-slate-400 hover:bg-slate-900 hover:text-white border border-transparent'
              }`}
            >
              <Icon size={18} className={viewMode === mode 
                ? color === 'emerald' ? 'text-emerald-400' : 'text-blue-400' 
                : 'text-slate-500 group-hover:text-slate-300'} />
              {isOpen && <span className="text-sm font-medium">{label}</span>}
            </button>
          ))}
        </div>

        {isOpen && (
          <div className="p-1 bg-slate-900 rounded-xl flex gap-1 border border-slate-800">
            <button
              onClick={() => onLanguageChange('en')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${language === 'en' ? 'bg-slate-700 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
            >
              English
            </button>
            <button
              onClick={() => onLanguageChange('ta')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${language === 'ta' ? 'bg-slate-700 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
            >
              தமிழ்
            </button>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-4 custom-scrollbar space-y-4 mt-2">
        <div>
          {isOpen && <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 px-2">History</p>}
          <div className="space-y-1">
            {sessions.filter(s => !s.hiddenFromSidebar).map((session) => (
              <button
                key={session.id}
                onClick={() => {
                  onSelectSession(session.id);
                  onSetViewMode('chat');
                }}
                className={`flex items-center gap-3 w-full p-3 rounded-xl transition-all group ${currentSessionId === session.id && viewMode === 'chat'
                  ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-white border border-transparent'
                  }`}
              >
                <MessageSquare size={18} className={currentSessionId === session.id && viewMode === 'chat' ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'} />
                {isOpen && (
                  <span className="truncate text-sm font-medium text-left flex-1">
                    {session.title || 'Untitled Session'}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <div className="p-4 border-t border-slate-800/50 space-y-1">
        <button
          onClick={onOpenSettings}
          className="flex items-center gap-3 w-full p-3 text-slate-400 hover:bg-slate-900 hover:text-white rounded-xl transition-colors group"
        >
          <Settings size={18} className="text-slate-500 group-hover:text-slate-300" />
          {isOpen && <span className="text-sm font-medium">Settings</span>}
        </button>
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full p-3 text-red-400/80 hover:bg-red-950/20 hover:text-red-400 rounded-xl transition-colors group"
        >
          <LogOut size={18} />
          {isOpen && <span className="text-sm font-medium">Log out</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
