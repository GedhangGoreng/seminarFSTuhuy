import { createContext, useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LANG_STORAGE_KEY } from '../i18n';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const { i18n } = useTranslation();
  const [language, setLanguageState] = useState(i18n.language || 'id');

  const setLanguage = (lang) => {
    const next = lang === 'en' ? 'en' : 'id';
    i18n.changeLanguage(next);
    localStorage.setItem(LANG_STORAGE_KEY, next);
    setLanguageState(next);
    document.documentElement.lang = next;
  };

  const toggleLanguage = () => {
    setLanguage(language === 'id' ? 'en' : 'id');
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
