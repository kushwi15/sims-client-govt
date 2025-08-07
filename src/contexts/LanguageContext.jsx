import React, { createContext, useState, useContext } from 'react';

// Create a context for the language
const LanguageContext = createContext();

// Create a provider component
export const LanguageProvider = ({ children }) => {
  const [isEnglish, setIsEnglish] = useState(true); // Default language is English

  const toggleLanguage = () => {
    setIsEnglish(prev => !prev);
  };

  const t = (en, te) => (isEnglish ? en : te);

  return (
    <LanguageContext.Provider value={{ isEnglish, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

// Custom hook to use the language context
export const useLanguage = () => useContext(LanguageContext);