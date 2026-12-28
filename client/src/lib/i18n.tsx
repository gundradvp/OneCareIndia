import React, { createContext, useContext, useState } from 'react';

export type LangCode = 'en' | 'ar' | 'hi' | 'ta' | 'te';

export const LANGUAGES: Array<{ code: LangCode; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'ar', label: 'العربية' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'te', label: 'తెలుగు' },
];

const DICTIONARY: Record<LangCode, Record<string, string>> = {
  en: {
    home: 'Home',
    hospitals: 'Hospitals',
    doctors: 'Doctors',
    blogs: 'Blogs',
    journey: 'My Journey',
    services: 'Travel & Stay',
    documents: 'Documents',
    invoices: 'Invoices',
    enquiry: 'Tele-Consultation',
    signIn: 'Sign In',
  },
  ar: {
    home: 'الرئيسية',
    hospitals: 'المستشفيات',
    doctors: 'الأطباء',
    blogs: 'المدونة',
    journey: 'رحلتي',
    services: 'السفر والإقامة',
    documents: 'المستندات',
    invoices: 'الفواتير',
    enquiry: 'استشارة عن بعد',
    signIn: 'تسجيل الدخول',
  },
  hi: {
    home: 'होम',
    hospitals: 'अस्पताल',
    doctors: 'डॉक्टर',
    blogs: 'ब्लॉग',
    journey: 'मेरी यात्रा',
    services: 'यात्रा और ठहरना',
    documents: 'दस्तावेज़',
    invoices: 'बिल',
    enquiry: 'टेली-परामर्श',
    signIn: 'लॉग इन',
  },
  ta: {
    home: 'முகப்பு',
    hospitals: 'மருத்துவமனைகள்',
    doctors: 'மருத்துவர்கள்',
    blogs: 'வலைப்பதிவு',
    journey: 'என் பயணம்',
    services: 'பயணம் & தங்குமிடம்',
    documents: 'ஆவணங்கள்',
    invoices: 'கட்டணங்கள்',
    enquiry: 'தொலை மருத்துவம்',
    signIn: 'உள்நுழைய',
  },
  te: {
    home: 'హోమ్',
    hospitals: 'ఆసుపత్రులు',
    doctors: 'వైద్యులు',
    blogs: 'బ్లాగులు',
    journey: 'నా ప్రయాణం',
    services: 'ప్రయాణం & వసతి',
    documents: 'పత్రాలు',
    invoices: 'బిల్లులు',
    enquiry: 'టెలి-కన్సల్టేషన్',
    signIn: 'లాగిన్',
  },
};

interface I18nContextValue {
  lang: LangCode;
  setLang: (lang: LangCode) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<LangCode>('en');

  function t(key: string) {
    return DICTIONARY[lang]?.[key] ?? DICTIONARY.en[key] ?? key;
  }

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
