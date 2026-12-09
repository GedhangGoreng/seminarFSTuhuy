import { Globe } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function LanguageSwitcher({ className = '' }) {
  const { language, setLanguage } = useLanguage();

  return (
    <div
      className={`inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs ${className}`}
      role="group"
      aria-label="Language switcher"
    >
      <Globe className="ml-2 mr-1 h-3.5 w-3.5 text-slate-400 hidden sm:block" />
      <button
        type="button"
        onClick={() => setLanguage('id')}
        className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
          language === 'id'
            ? 'bg-academic-700 text-white'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        ID
      </button>
      <button
        type="button"
        onClick={() => setLanguage('en')}
        className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
          language === 'en'
            ? 'bg-academic-700 text-white'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        EN
      </button>
    </div>
  );
}
