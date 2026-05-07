import React, { useState, useRef } from 'react'; 

import { Upload, FileText, Loader2, AlertCircle, Info, Image as ImageIcon, CheckCircle2 } from 'lucide-react';
import { readPrescription, fileToBase64 } from '../services/prescriptionService';
import { Language } from '../types';

interface PrescriptionReaderProps {
  language: Language;
}

const PrescriptionReader: React.FC<PrescriptionReaderProps> = ({ language }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError(language === 'en' ? 'Please upload an image file.' : 'தயவுசெய்து ஒரு படக் கோப்பைப் பதிவேற்றவும்.');
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setAnalysis(null);
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setIsLoading(true);
    setError(null);
    try {
      const base64 = await fileToBase64(selectedFile);
      const result = await readPrescription(base64, language);
      setAnalysis(result);
    } catch (err) {
      setError(language === 'en' ? 'Failed to analyze prescription.' : 'மருந்துச் சீட்டைப் பகுப்பாய்வு செய்ய முடியவில்லை.');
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
        <div className="p-3 bg-emerald-100 text-emerald-600 rounded-2xl">
          <FileText size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {language === 'en' ? 'Prescription Reader' : 'மருந்துச் சீட்டு படிப்பான்'}
          </h2>
          <p className="text-slate-500 text-sm">
            {language === 'en' ? 'Upload a prescription photo to understand medicine names and dosages.' : 'மருந்துப் பெயர்கள் மற்றும் அளவுகளைப் புரிந்து கொள்ள மருந்துச் சீட்டு புகைப்படத்தைப் பதிவேற்றவும்.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload Section */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 h-fit">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer group relative overflow-hidden border-2 border-dashed rounded-2xl transition-all duration-300 flex flex-col items-center justify-center p-8 text-center
              ${previewUrl ? 'border-emerald-200 bg-emerald-50/10' : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100 hover:border-slate-300'}`}
          >
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
              aria-label={language === 'en' ? 'Upload prescription image' : 'மருந்துச் சீட்டு படத்தைப் பதிவேற்றவும்'}
            />
            
            {previewUrl ? (
              <div className="w-full">
                <img src={previewUrl} alt="Preview" className="max-h-64 mx-auto rounded-xl shadow-md border border-white" />
                <div className="mt-4 flex items-center justify-center gap-2 text-emerald-600 font-bold">
                  <CheckCircle2 size={20} />
                  <span>{language === 'en' ? 'Image Selected' : 'படம் தேர்ந்தெடுக்கப்பட்டது'}</span>
                </div>
                <p className="text-slate-500 text-xs mt-1 truncate max-w-full italic px-4">
                  {selectedFile?.name}
                </p>
              </div>
            ) : (
              <>
                <div className="p-4 bg-white rounded-full shadow-sm text-slate-400 mb-4 group-hover:scale-110 transition-transform">
                  <Upload size={32} />
                </div>
                <h3 className="font-bold text-slate-800">
                  {language === 'en' ? 'Click to upload image' : 'படத்தைப் பதிவேற்ற கிளிக் செய்யவும்'}
                </h3>
                <p className="text-slate-500 text-sm mt-1">
                  {language === 'en' ? 'PNG, JPG or JPEG (Max 10MB)' : 'PNG, JPG அல்லது JPEG (அதிகபட்சம் 10MB)'}
                </p>
              </>
            )}
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isLoading || !selectedFile}
            className="w-full mt-6 bg-emerald-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-emerald-600/20"
          >
            {isLoading ? <Loader2 className="animate-spin" size={20} /> : <FileText size={20} />}
            {language === 'en' ? 'Analyze Prescription' : 'மருந்துச் சீட்டை பகுப்பாய்வு செய்'}
          </button>
        </div>

        {/* Analysis Section */}
        <div className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3 text-red-600">
              <AlertCircle size={20} />
              <p className="font-medium text-sm">{error}</p>
            </div>
          )}

          {analysis ? (
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 animate-in zoom-in-95 duration-300 h-full">
              <div className="prose prose-slate max-w-none">
                {formatText(analysis)}
              </div>
              <div className="mt-8 p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-3">
                <Info className="text-amber-600 shrink-0 mt-0.5" size={18} />
                <p className="text-sm text-amber-800 leading-snug italic">
                  {language === 'en' 
                    ? 'Note: This analysis is AI-generated based on the image provided. Always follow the original doctor\'s written instructions and consult a pharmacist if unsure.' 
                    : 'குறிப்பு: இந்த பகுப்பாய்வு வழங்கப்பட்ட படத்தின் அடிப்படையில் AI-ஆல் உருவாக்கப்பட்டது. எப்போதும் அசல் மருத்துவரின் எழுதப்பட்ட வழிமுறைகளைப் பின்பற்றவும் மற்றும் உறுதியாக தெரியவில்லை என்றால் மருந்தாளுநரை அணுகவும்.'}
                </p>
              </div>
            </div>
          ) : !isLoading && (
            <div className="flex flex-col items-center justify-center p-12 text-center text-slate-400 bg-white rounded-3xl border border-slate-50 min-h-[400px]">
              <div className="p-6 bg-slate-50 rounded-full mb-4">
                <ImageIcon size={48} />
              </div>
              <h3 className="font-bold text-slate-700 mb-1">
                {language === 'en' ? 'Ready for analysis' : 'பகுப்பாய்விற்கு தயார்'}
              </h3>
              <p className="max-w-xs text-sm">
                {language === 'en' 
                  ? 'Upload a prescription photo to see the AI breakdown here.' 
                  : 'AI பகுப்பாய்வைக் காண மருந்துச் சீட்டு புகைப்படத்தைப் பதிவேற்றவும்.'}
              </p>
            </div>
          )}

          {isLoading && (
            <div className="flex flex-col items-center justify-center p-12 text-center text-slate-400 bg-white rounded-3xl border border-slate-50 min-h-[400px]">
              <div className="p-6 bg-blue-50 rounded-full mb-4 text-blue-600">
                <Loader2 size={48} className="animate-spin" />
              </div>
              <h3 className="font-bold text-slate-700 mb-1">
                {language === 'en' ? 'Thinking...' : 'சிந்திக்கிறது...'}
              </h3>
              <p className="max-w-xs text-sm text-blue-500 animate-pulse font-medium">
                {language === 'en' 
                  ? 'Extracting text and identifying medicines...' 
                  : 'உரையைப் பிரித்தெடுத்தல் மற்றும் மருந்துகளை அடையாளம் காணுதல்...'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PrescriptionReader;
