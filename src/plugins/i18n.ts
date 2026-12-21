import { createI18n } from 'vue-i18n'
import pt from '@/locales/pt.json'
import en from '@/locales/en.json'

type MessageSchema = typeof pt

function getSavedLanguage(): string {
  if (typeof globalThis.localStorage !== 'undefined' && typeof globalThis.localStorage.getItem === 'function') {
    return globalThis.localStorage.getItem('language') || 'pt'
  }
  return 'pt'
}

const i18n = createI18n<[MessageSchema], 'pt' | 'en'>({
  legacy: false,
  locale: getSavedLanguage(),
  fallbackLocale: 'en',
  messages: {
    pt,
    en
  }
})

export default i18n