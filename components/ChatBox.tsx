
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, User, Bot, Loader2, HeartPulse, AlertTriangle, ShieldCheck, Mic, MicOff, Paperclip, X, FileText, Image as ImageIcon, FolderOpen } from 'lucide-react';
import { Message, Attachment, Language, AppSettings } from '../types';

interface ChatBoxProps {
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (text: string, attachments?: Attachment[]) => void;
  language: Language;
  settings: AppSettings;
}

const ChatBox: React.FC<ChatBoxProps> = ({ messages, isLoading, onSendMessage, language, settings }) => {
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = language === 'ta' ? 'ta-IN' : 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => (prev + ' ' + transcript).trim());
        setIsRecording(false);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        if (event.error === 'not-allowed') {
          alert('Microphone access was denied. Please allow microphone permissions in your browser settings.');
        }
        setIsRecording(false);
      };

      recognition.onend = () => setIsRecording(false);

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [language]);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert(
        language === 'ta'
          ? 'உங்கள் உலாவியில் குரல் பதிவு ஆதரிக்கப்படவில்லை. Chrome ஐப் பயன்படுத்தவும்.'
          : 'Speech recognition is not supported in your browser. Please use Google Chrome or Microsoft Edge.'
      );
      return;
    }

    if (isRecording) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.error(e);
      }
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (e) {
        console.error("Failed to start speech recognition:", e);
        setIsRecording(false);
      }
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isFolder = false) => {
    const files = e.target.files;
    if (!files) return;

    const newAttachments: Attachment[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();

      const fileData = await new Promise<string>((resolve) => {
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsDataURL(file);
      });

      newAttachments.push({
        name: isFolder ? (file as any).webkitRelativePath || file.name : file.name,
        type: file.type || 'application/octet-stream',
        data: fileData,
        preview: file.type.startsWith('image/') ? fileData : undefined
      });
    }

    setAttachments(prev => [...prev, ...newAttachments]);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (folderInputRef.current) folderInputRef.current.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const scrollToBottom = useCallback((force = false) => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 150;
    if (force || isAtBottom) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, scrollToBottom]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((input.trim() || attachments.length > 0) && !isLoading) {
      onSendMessage(input.trim(), attachments);
      setInput('');
      setAttachments([]);
    }
  };

  const formatText = (text: string) => {
    const fontSizeMap = { sm: 'text-xs', base: 'text-sm', lg: 'text-base' };
    const currentSizeClass = fontSizeMap[settings.fontSize];

    return text.split('\n').map((line, i) => {
      if (line.startsWith('#')) return <h3 key={i} className={`font-bold mt-4 mb-2 text-slate-800 ${settings.fontSize === 'lg' ? 'text-2xl' : 'text-xl'}`}>{line.replace(/^#+\s*/, '')}</h3>;
      if (line.startsWith('**')) return <p key={i} className={`font-bold my-1 text-slate-900 ${currentSizeClass}`}>{line.replace(/\*\*/g, '')}</p>;
      if (line.startsWith('-')) return <li key={i} className={`ml-4 my-1 list-disc text-slate-700 ${currentSizeClass}`}>{line.replace(/^-\s*/, '')}</li>;
      return <p key={i} className={`my-1 text-slate-700 leading-relaxed ${currentSizeClass}`}>{line}</p>;
    });
  };

  return (
    <div className="flex flex-col h-full bg-white md:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
      <header className="px-6 py-4 border-b border-slate-100 bg-white/90 backdrop-blur-xl flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <HeartPulse size={28} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 text-lg leading-tight">Heal AI Diagnostics</h2>
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold tracking-wide">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              LIVE ANALYSIS ACTIVE
            </div>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-3">
          <div className={`px-4 py-2 bg-blue-50 rounded-2xl text-blue-700 text-xs font-bold border border-blue-200/50 uppercase tracking-tighter`}>
            {settings.responseStyle} mode
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 rounded-2xl text-amber-700 text-xs font-bold border border-amber-200/50">
            <AlertTriangle size={16} />
            MEDICAL FOCUS
          </div>
        </div>
      </header>

      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto min-h-0 p-4 md:p-8 space-y-8 custom-scrollbar bg-slate-50/30"
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto space-y-8 py-12">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500/10 blur-3xl rounded-full"></div>
              <div className="relative w-24 h-24 bg-white shadow-2xl rounded-3xl flex items-center justify-center text-blue-600">
                <ShieldCheck size={48} />
              </div>
            </div>
            <div className="space-y-3">
              <h1 className="text-4xl font-black text-slate-900 tracking-tight">
                {language === 'ta' ? 'இன்று நீங்கள் எப்படி உணருகிறீர்கள்?' : 'How are you feeling today?'}
              </h1>
              <p className="text-slate-500 text-lg">
                {language === 'ta'
                  ? 'உங்கள் அறிகுறிகளை விவரிக்கவும் அல்லது மருத்துவ அறிக்கைகளைப் பதிவேற்றவும்.'
                  : 'Describe symptoms or upload reports for clinical analysis.'}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
              {[
                { en: 'Sharp chest pain', ta: 'கடுமையான நெஞ்சு வலி' },
                { en: 'Constant headache', ta: 'தொடர்ச்சியான தலைவலி' },
                { en: 'Recent skin rash', ta: 'தோல் தடிப்பு' },
                { en: 'Fatigue and fever', ta: 'சோர்வு மற்றும் காய்ச்சல்' }
              ].map(hint => (
                <button
                  key={hint.en}
                  onClick={() => onSendMessage(language === 'ta' ? hint.ta : hint.en)}
                  className="p-4 text-sm font-semibold text-slate-700 bg-white hover:bg-blue-600 hover:text-white rounded-2xl border border-slate-200 hover:border-blue-500 shadow-sm transition-all text-left active:scale-95"
                >
                  "{language === 'ta' ? hint.ta : hint.en}"
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) => (
            <div key={m.id} className={`flex gap-4 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex gap-4 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-10 h-10 rounded-2xl flex-shrink-0 flex items-center justify-center shadow-md ${m.role === 'user' ? 'bg-slate-800 text-white' : 'bg-blue-600 text-white'
                  }`}>
                  {m.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                </div>
                <div className="space-y-2 flex flex-col">
                  <div className={`rounded-3xl px-6 py-4 shadow-sm border ${m.role === 'user'
                    ? 'bg-blue-600 text-white border-blue-500 rounded-tr-none'
                    : 'bg-white text-slate-800 border-slate-100 rounded-tl-none shadow-slate-200/50'
                    }`}>
                    {m.attachments && m.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {m.attachments.map((att, idx) => (
                          <div key={idx} className={`p-2 rounded-xl flex items-center gap-2 text-xs font-bold ${m.role === 'user' ? 'bg-blue-700/50' : 'bg-slate-100 text-slate-600'}`}>
                            {att.preview ? <ImageIcon size={14} /> : <FileText size={14} />}
                            <span className="max-w-[120px] truncate">{att.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="leading-relaxed whitespace-pre-wrap">
                      {formatText(m.text)}
                    </div>
                    {m.options && m.options.length > 0 && (
                      <div className={`flex flex-wrap gap-2 mt-4 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {m.options.map((opt, i) => (
                          <button
                            key={i}
                            onClick={() => onSendMessage(opt)}
                            className="px-4 py-2 bg-blue-50/80 hover:bg-blue-100 text-blue-700 border border-blue-200/60 rounded-full text-sm font-semibold transition-all shadow-sm hover:shadow-md active:scale-95 text-left"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className={`text-[10px] font-bold text-slate-400 uppercase tracking-tighter ${m.role === 'user' ? 'text-right' : 'text-left'}`}>
                    {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div className="flex gap-4 justify-start animate-in fade-in slide-in-from-bottom-2">
            <div className="flex gap-4 max-w-[85%] flex-row">
              <div className="w-10 h-10 rounded-2xl flex-shrink-0 flex items-center justify-center bg-blue-600 text-white shadow-lg">
                <Bot size={20} />
              </div>
              <div className="rounded-3xl px-6 py-4 bg-white border border-slate-100 rounded-tl-none shadow-sm flex items-center gap-3">
                <Loader2 className="animate-spin text-blue-600" size={20} />
                <span className="text-sm text-slate-500 font-bold uppercase tracking-widest">
                  {language === 'ta' ? 'ஆராய்ச்சி செய்கிறது...' : 'Analyzing Clinical Data...'}
                </span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} className="h-4" />
      </div>

      <div className="p-4 md:p-8 bg-white border-t border-slate-100 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.05)]">
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-3 mb-4 max-w-4xl mx-auto p-2 bg-slate-50 rounded-2xl border border-slate-100 animate-in slide-in-from-bottom-2">
            {attachments.map((att, idx) => (
              <div key={idx} className="relative group bg-white border border-slate-200 p-2 pr-8 rounded-xl flex items-center gap-2 shadow-sm transition-all hover:border-blue-300">
                {att.preview ? (
                  <img src={att.preview} className="w-8 h-8 rounded-lg object-cover" alt="" />
                ) : (
                  <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                    <FileText size={16} />
                  </div>
                )}
                <span className="text-xs font-bold text-slate-600 max-w-[150px] truncate">{att.name}</span>
                <button
                  onClick={() => removeAttachment(idx)}
                  className="absolute right-1 top-1 p-1 bg-red-50 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-colors"
                  aria-label="Remove attachment"
                  title="Remove attachment"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="relative max-w-4xl mx-auto flex flex-col gap-3">
          <div className="relative group">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder={language === 'ta' ? "உங்கள் மருத்துவ புகாரை விவரிக்கவும்..." : "Describe your medical concern..."}
              className="w-full pl-6 pr-32 py-5 bg-slate-50 border-2 border-slate-100 rounded-3xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white transition-all text-slate-800 placeholder-slate-400 font-medium resize-none min-h-[72px] max-h-48 custom-scrollbar"
              rows={1}
            />

            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
              <button
                type="button"
                onClick={toggleRecording}
                className={`p-3 rounded-2xl transition-all ${isRecording
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-white text-slate-400 hover:text-blue-600 hover:bg-blue-50 border border-slate-100 shadow-sm'
                  }`}
                aria-label="Toggle voice recording"
                title="Toggle voice recording"
              >
                {isRecording ? <MicOff size={22} /> : <Mic size={22} />}
              </button>

              <div className="relative group">
                <button
                  type="button"
                  className="p-3 bg-white text-slate-400 hover:text-blue-600 hover:bg-blue-50 border border-slate-100 rounded-2xl shadow-sm transition-all"
                  aria-label="Attachment options"
                  title="Attachment options"
                >
                  <Paperclip size={22} />
                </button>
                <div className="absolute bottom-full right-0 mb-3 hidden group-hover:flex flex-col bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden p-1 min-w-[160px] animate-in slide-in-from-bottom-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-3 p-3 text-sm font-bold text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors"
                  >
                    <ImageIcon size={18} /> Upload Files
                  </button>
                  <button
                    type="button"
                    onClick={() => folderInputRef.current?.click()}
                    className="flex items-center gap-3 p-3 text-sm font-bold text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors"
                  >
                    <FolderOpen size={18} /> Upload Folder
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={(!input.trim() && attachments.length === 0) || isLoading}
                className={`p-3.5 rounded-2xl transition-all ${(input.trim() || attachments.length > 0) && !isLoading
                  ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-300 active:scale-95'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                aria-label="Send message"
                title="Send message"
              >
                <Send size={22} />
              </button>
            </div>
          </div>

          <input
            title="Upload Files"
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
            multiple
            accept="image/*,application/pdf,text/plain"
          />
          <input
            title="Upload Folder"
            type="file"
            ref={folderInputRef}
            onChange={(e) => handleFileUpload(e, true)}
            className="hidden"
            {...({
              webkitdirectory: "",
              mozdirectory: "",
              directory: ""
            } as any)}
          />
        </form>
        <p className="text-center text-[11px] text-slate-400 mt-6 uppercase tracking-[0.2em] font-black">
          {language === 'ta'
            ? 'Heal AI தகவல் நோக்கங்களுக்காக மட்டுமே. மருத்துவ ஆலோசனைக்கு மருத்துவரை அணுகவும்.'
            : 'Clinical Diagnostic Assistant • Consult Professionals for Treatments'}
        </p>
      </div>
    </div>
  );
};

export default ChatBox;
