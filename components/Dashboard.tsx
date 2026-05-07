import React, { useMemo, useState } from 'react';
import { ChatSession } from '../types';
import { Clock, MessageSquare, Activity, Users, Search, Calendar, ChevronRight, User as UserIcon, Mail, Camera, Trash2, Loader2, Pencil, Check, X, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { updateProfile } from 'firebase/auth';


interface DashboardProps {
    sessions: ChatSession[];
    onSelectSession: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ sessions, onSelectSession }) => {
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [isUpdatingPhoto, setIsUpdatingPhoto] = useState(false);
    const [localPhoto, setLocalPhoto] = useState(user?.photoURL || null);
    const [isEditingName, setIsEditingName] = useState(false);
    const [nameInput, setNameInput] = useState(user?.displayName || '');
    const [isSavingName, setIsSavingName] = useState(false);
    const [localName, setLocalName] = useState(user?.displayName || '');
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        setLocalPhoto(user?.photoURL || null);
        setLocalName(user?.displayName || '');
        setNameInput(user?.displayName || '');
    }, [user?.photoURL, user?.displayName]);

    const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !user) return;

        setIsUpdatingPhoto(true);
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = async () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                const MAX = 120;
                let w = img.width, h = img.height;
                if (w > h) { if (w > MAX) { h *= MAX / w; w = MAX; } } 
                else { if (h > MAX) { w *= MAX / h; h = MAX; } }
                
                canvas.width = w; canvas.height = h;
                ctx?.drawImage(img, 0, 0, w, h);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
                
                try {
                    await updateProfile(user, { photoURL: dataUrl });
                    setLocalPhoto(dataUrl);
                } catch (err: any) {
                    console.error('Failed to update:', err);
                    alert(err.code === 'auth/invalid-photo-url' ? 'Image too large. Cannot save to profile.' : 'Failed to save.');
                } finally {
                    setIsUpdatingPhoto(false);
                }
            };
            img.src = e.target?.result as string;
        };
        reader.readAsDataURL(file);
    };

    const handleRemovePhoto = async () => {
        if (!user) return;
        setIsUpdatingPhoto(true);
        try {
            await updateProfile(user, { photoURL: "" });
            setLocalPhoto(null);
        } catch (err) {
            console.error('Failed to clear photo', err);
        } finally {
            setIsUpdatingPhoto(false);
        }
    };

    const handleSaveName = async () => {
        if (!user || !nameInput.trim()) return;
        setIsSavingName(true);
        try {
            await updateProfile(user, { displayName: nameInput.trim() });
            setLocalName(nameInput.trim());
            setIsEditingName(false);
        } catch (err) {
            console.error('Failed to update name', err);
        } finally {
            setIsSavingName(false);
        }
    };

    const handleCancelName = () => {
        setNameInput(localName);
        setIsEditingName(false);
    };

    const stats = useMemo(() => {
        const totalPatients = sessions.length;
        const recentActivity = sessions.filter(
            (s) => new Date().getTime() - new Date(s.createdAt).getTime() < 7 * 24 * 60 * 60 * 1000
        ).length;

        const languages = sessions.reduce((acc, s) => {
            acc[s.language] = (acc[s.language] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        const primaryLanguage = Object.keys(languages).reduce((a, b) => (languages[a] > languages[b] ? a : b), 'en');

        return { totalPatients, recentActivity, primaryLanguage: primaryLanguage === 'ta' ? 'தமிழ்' : 'English' };
    }, [sessions]);

    const filteredSessions = useMemo(() => {
        // Only show sessions that have actual messages (not blank "New Diagnosis" stubs)
        return sessions
            .filter(s => s.messages.length > 0)
            .filter(s => s.title.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [sessions, searchTerm]);

    return (
        <div className="flex flex-col h-full overflow-y-auto custom-scrollbar p-6 lg:p-10 max-w-7xl mx-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">Patient Dashboard</h1>
                <p className="text-slate-500">Overview of your profile and clinical diagnostic history.</p>
            </div>

            {/* Profile Section */}
            {user && (
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 mb-10 flex flex-col md:flex-row items-center md:items-start gap-6">
                    <div className="flex flex-col items-center gap-3">
                        <input type="file" accept="image/*" ref={fileInputRef} hidden onChange={handlePhotoChange} />
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUpdatingPhoto}
                            className="relative group w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden flex-shrink-0 border-4 border-white shadow-lg cursor-pointer transition-transform hover:scale-105"
                        >
                            {isUpdatingPhoto ? (
                                <Loader2 size={32} className="text-blue-500 animate-spin" />
                            ) : localPhoto ? (
                                <img src={localPhoto} alt={user.displayName || 'Profile'} className="w-full h-full object-cover" />
                            ) : (
                                <UserIcon size={40} className="text-blue-500" />
                            )}
                            <div className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center text-white transition-all opacity-0 group-hover:opacity-100">
                                <Camera size={24} />
                            </div>
                        </button>
                        
                        {localPhoto && (
                            <button 
                                onClick={handleRemovePhoto} 
                                disabled={isUpdatingPhoto}
                                className="flex items-center gap-1.5 text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-full transition-colors"
                            >
                                <Trash2 size={14} /> Remove
                            </button>
                        )}
                    </div>
                    
                    <div className="flex-1 text-center md:text-left flex flex-col justify-center">
                        {/* Editable name */}
                        {isEditingName ? (
                            <div className="flex items-center gap-2 justify-center md:justify-start">
                                <input
                                    autoFocus
                                    value={nameInput}
                                    onChange={(e) => setNameInput(e.target.value)}
                                    onKeyDown={(e) => { if (e.key === 'Enter') handleSaveName(); if (e.key === 'Escape') handleCancelName(); }}
                                    className="text-xl font-bold text-slate-900 bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full max-w-xs"
                                    placeholder="Enter your name"
                                />
                                <button
                                    onClick={handleSaveName}
                                    disabled={isSavingName || !nameInput.trim()}
                                    className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors"
                                    title="Save"
                                >
                                    {isSavingName ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                                </button>
                                <button
                                    onClick={handleCancelName}
                                    className="p-2 bg-slate-100 text-slate-500 rounded-xl hover:bg-slate-200 transition-colors"
                                    title="Cancel"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 justify-center md:justify-start group/name">
                                <h2 className="text-2xl font-bold text-slate-900">{localName || 'Anonymous Patient'}</h2>
                                <button
                                    onClick={() => { setNameInput(localName); setIsEditingName(true); }}
                                    className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg opacity-0 group-hover/name:opacity-100 transition-all"
                                    title="Edit name"
                                >
                                    <Pencil size={15} />
                                </button>
                            </div>
                        )}
                        <div className="flex flex-col md:flex-row gap-2 md:gap-4 mt-3 text-slate-500 justify-center md:justify-start">
                            <div className="flex items-center justify-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                                <Mail size={16} className="text-slate-400" />
                                <span className="text-sm font-medium">{user.email || 'No email provided'}</span>
                            </div>
                            {user.metadata.creationTime && (
                                <div className="flex items-center justify-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                                    <Calendar size={16} className="text-slate-400" />
                                    <span className="text-sm font-medium">Joined {new Date(user.metadata.creationTime).toLocaleDateString()}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-4">Consultation Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4 hover:shadow-md transition-shadow">
                    <div className="p-4 bg-blue-100/50 text-blue-600 rounded-xl">
                        <Users size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-500">Total Consultations</p>
                        <h3 className="text-2xl font-bold text-slate-900">{stats.totalPatients}</h3>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4 hover:shadow-md transition-shadow">
                    <div className="p-4 bg-emerald-100/50 text-emerald-600 rounded-xl">
                        <Activity size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-500">Last 7 Days</p>
                        <h3 className="text-2xl font-bold text-slate-900">{stats.recentActivity}</h3>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4 hover:shadow-md transition-shadow">
                    <div className="p-4 bg-purple-100/50 text-purple-600 rounded-xl">
                        <MessageSquare size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-500">Primary Language</p>
                        <h3 className="text-2xl font-bold text-slate-900">{stats.primaryLanguage}</h3>
                    </div>
                </div>
            </div>

            {/* Search and Table Content */}
            <div className="bg-white border text-slate-900 shadow-sm rounded-2xl flex-1 flex flex-col overflow-hidden">
                <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-lg font-bold">Past Consultations</h2>
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                                <Lock size={11} /> Permanent Record
                            </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">All consultations are saved permanently and cannot be deleted.</p>
                    </div>

                    <div className="relative w-full sm:w-72">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <Search size={18} className="text-slate-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search patients or symptoms..."
                            className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block pl-10 p-2.5 transition-colors"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-auto">
                    {filteredSessions.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-12 text-center h-full">
                            <div className="bg-slate-50 p-6 rounded-full text-slate-400 mb-4">
                                <Search size={48} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-700 mb-2">No consultations found</h3>
                            <p className="text-slate-500 max-w-sm">
                                {searchTerm ? 'Try checking for typos or using different keywords.' : 'When you start a new diagnosis chat, it will appear here.'}
                            </p>
                        </div>
                    ) : (
                        <table className="w-full text-sm text-left text-slate-600">
                            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200 sticky top-0">
                                <tr>
                                    <th scope="col" className="px-6 py-4 font-semibold">Diagnosis / Topic</th>
                                    <th scope="col" className="px-6 py-4 font-semibold hidden md:table-cell">Status</th>
                                    <th scope="col" className="px-6 py-4 font-semibold hidden md:table-cell">Date & Time</th>
                                    <th scope="col" className="px-6 py-4 font-semibold hidden md:table-cell">Messages</th>
                                    <th scope="col" className="px-6 py-4 font-semibold text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredSessions.map((session) => (
                                    <tr key={session.id} className="bg-white hover:bg-slate-50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                                                {session.title || 'Untitled Session'}
                                            </div>
                                            <div className="text-xs text-slate-400 mt-1 md:hidden">
                                                {new Date(session.createdAt).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 hidden md:table-cell">
                                            {session.hiddenFromSidebar ? (
                                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-full">
                                                    <Lock size={10} /> Archived
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full">
                                                    ● Active
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 hidden md:table-cell">
                                            <div className="flex items-center gap-2 text-slate-500">
                                                <Calendar size={14} />
                                                {new Date(session.createdAt).toLocaleDateString()}
                                                <span className="text-slate-300 mx-1">•</span>
                                                <Clock size={14} />
                                                {new Date(session.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 hidden md:table-cell">
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-600">
                                                {session.messages.length} msgs
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => onSelectSession(session.id)}
                                                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors group"
                                            >
                                                View Details
                                                <ChevronRight size={16} className="text-blue-400 group-hover:text-blue-600 transition-colors group-hover:translate-x-0.5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
