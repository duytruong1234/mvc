import { useContext } from 'react';
import LanguageContext from '../context/LanguageContext';
import { adminTranslations } from '../utils/translations';

export const useTranslation = () => {
  const { language } = useContext(LanguageContext);
  
  const t = (key) => {
    const keys = key.split('.');
    let value = adminTranslations[language];
    
    for (const k of keys) {
      if (value && typeof value === 'object') {
        value = value[k];
      } else {
        return key; // Return key if translation not found
      }
    }
    
    return value || key;
  };

  return { t, language };
};