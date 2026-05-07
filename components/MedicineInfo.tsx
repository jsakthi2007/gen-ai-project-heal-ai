import React, { useState } from 'react'; 

import { Search, Pill, Loader2, AlertCircle, Info } from 'lucide-react';
import { getMedicineInfo } from '../services/medicineService';
import { Language } from '../types';

interface MedicineInfoProps {
  language: Language;
}

const MedicineInfo: React.FC<MedicineInfoProps> = ({ language }) => {
  const [medicine, setMedicine] = useState('');
  const [info, setInfo] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!medicine.trim()) return;

    setIsLoading(true);
    setError(null);
    try {
      const result = await getMedicineInfo(medicine, language);
      setInfo(result);
    } catch (err) {
      setError(language === 'en' ? 'Failed to fetch medicine information.' : 'மருந்து தகவலைப் பெற முடியவில்லை.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatText = (text: string) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('**') && line.endsWith('**')) {
        return <h3 key={i} className="text-lg font-bold text-slate-900 mt-4 mb-2">{line.replace(/\*\*/g, '')}</h3>;
      }
      return <p key={i} className="text-slate-700 mb-1 leading-relaxed">{line}</p>;
    });
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-blue-100 text-blue-600 rounded-2xl">
          <Pill size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {language === 'en' ? 'Medicine Information' : 'மருந்து தகவல்'}
          </h2>
          <p className="text-slate-500 text-sm">
            {language === 'en' ? 'Search for any medicine to get details, dosage, and warnings.' : 'விவரங்கள், அளவு மற்றும் எச்சரிக்கைகளைப் பெற ஏதேனும் மருந்தைத் தேடுங்கள்.'}
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <form onSubmit={handleSearch} className="relative">
          <input
            type="text"
            value={medicine}
            onChange={(e) => setMedicine(e.target.value)}
            placeholder={language === 'en' ? 'Enter medicine name (e.g. Paracetamol)...' : 'மருந்து பெயரை உள்ளிடவும் (எ.கா. பாராசிட்டமால்)...'}
            className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-2xl pl-12 pr-4 py-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <button
            type="submit"
            disabled={isLoading || !medicine.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-600/20"
          >
            {isLoading ? <Loader2 className="animate-spin" size={20} /> : (language === 'en' ? 'Search' : 'தேடு')}
          </button>
        </form>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3 text-red-600">
          <AlertCircle size={20} />
          <p className="font-medium text-sm">{error}</p>
        </div>
      )}

      {info && (
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 animate-in zoom-in-95 duration-300">
          <div className="prose prose-slate max-w-none">
            {formatText(info)}
          </div>
          <div className="mt-8 p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-3">
            <Info className="text-amber-600 shrink-0 mt-0.5" size={18} />
            <p className="text-sm text-amber-800 leading-snug italic">
              {language === 'en' 
                ? 'Disclaimer: This information is AI-generated and should not replace professional medical advice. Always consult a doctor before taking any medication.' 
                : 'பொறுப்புத் துறப்பு: இந்தத் தகவல் AI-ஆல் உருவாக்கப்பட்டது மற்றும் தொழில்முறை மருத்துவ ஆலோசனையை மாற்றக்கூடாது. எந்தவொரு மருந்தையும் உட்கொள்ளும் முன் எப்போதும் மருத்துவரை அணுகவும்.'}
            </p>
          </div>
        </div>
      )}

      {!info && !isLoading && !error && (
        <div className="flex flex-col items-center justify-center p-12 text-center text-slate-400">
          <div className="p-6 bg-slate-50 rounded-full mb-4">
            <Pill size={48} />
          </div>
          <h3 className="font-bold text-slate-700 mb-1">
            {language === 'en' ? 'No information yet' : 'இன்னும் தகவல் இல்லை'}
          </h3>
          <p className="max-w-xs text-sm">
            {language === 'en' 
              ? 'Enter a medicine name and search to get started.' 
              : 'தொடங்குவதற்கு மருந்தின் பெயரை உள்ளிட்டு தேடவும்.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default MedicineInfo;
