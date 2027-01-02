import { createI18n, isLocale, readCatalog, useI18n, type Locale } from '@fictjs/i18n'
import { locales, sourceLocale } from '../i18n.generated/catalogs.js'
import en from '../i18n.generated/data/en/common.json' with { type: 'json' }
import zh from '../i18n.generated/data/zh-CN/common.json' with { type: 'json' }
import { formatDay, relativeDay } from './tasks'

export const languageKey = 'dayflow.language'

function initialLocale(): Locale {
  try {
    const saved = localStorage.getItem(languageKey)
    if (saved !== null && isLocale(saved, locales)) return saved
  } catch {
    // Storage may be disabled. Language switching still works for this visit.
  }
  // Use the English source catalog regardless of the browser's language.
  return sourceLocale
}

// Both small catalogs are bundled so the very first render uses the selected language.
export function createDayflowI18n(locale = initialLocale()) {
  return createI18n({
    locale,
    fallbackLocale: sourceLocale,
    locales,
    messages: { en: readCatalog(en), 'zh-CN': readCatalog(zh) },
  })
}

export function useDayLabels() {
  const { t, locale } = useI18n()
  const date = (day: string, today: string, weekday = false) => formatDay(day, today, locale(), weekday)
  const dayTitle = (day: string, today: string) => {
    const relative = relativeDay(day, today)
    return relative ? t(relative) : date(day, today)
  }
  return { date, dayTitle }
}
