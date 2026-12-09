import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import id from './id.json';

const LANG_STORAGE_KEY = 'fst_scms_language';
const savedLang = localStorage.getItem(LANG_STORAGE_KEY) || 'id';

i18n.use(initReactI18next).init({
  resources: {
    id: { translation: id },
    en: { translation: en },
  },
  lng: savedLang,
  fallbackLng: 'id',
  interpolation: {
    escapeValue: false,
  },
});

export { LANG_STORAGE_KEY };
export default i18n;
