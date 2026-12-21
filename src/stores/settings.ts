import type { LanguageType, Settings } from '@/types/Settings'
import { defineStore } from 'pinia'
import i18n from '@/plugins/i18n'
import type { Composer } from 'vue-i18n'

function getStoredLanguage(): LanguageType {
    if (typeof globalThis.localStorage !== 'undefined' && typeof globalThis.localStorage.getItem === 'function') {
        return (globalThis.localStorage.getItem('language') || 'en') as LanguageType
    }
    return 'en'
}

export const useSettingsStore = defineStore('settings', {
    state: (): Settings => ({
        minStreamDuration: 30 as number,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        language: getStoredLanguage()
    }),
    actions: {
        setLanguage(lang: LanguageType) {
            this.language = lang
            const globalI18n = i18n.global as unknown as Composer
            globalI18n.locale.value = lang
            if (typeof globalThis.localStorage !== 'undefined' && typeof globalThis.localStorage.setItem === 'function') {
                globalThis.localStorage.setItem('language', lang)
            }
        }
    }
})
