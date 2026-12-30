import { createContext, useContext } from 'react'

export type Language = 'ru' | 'en'
export const LanguageContext = createContext<Language>('ru')

export function useLanguage() {
  return useContext(LanguageContext)
}

const storageKey = 'lonely-beaver-language'

export function readLanguage(): Language {
  try {
    return localStorage.getItem(storageKey) === 'en' ? 'en' : 'ru'
  } catch {
    return 'ru'
  }
}

export function saveLanguage(language: Language) {
  try {
    localStorage.setItem(storageKey, language)
  } catch {
    // Storage may be disabled.
  }
}
