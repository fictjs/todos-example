import { createI18n, readCatalog, useI18n, type Locale } from '@fictjs/i18n'
import en from '../i18n.generated/data/en/common.json' with { type: 'json' }
import zh from '../i18n.generated/data/zh-CN/common.json' with { type: 'json' }
import { formatDay, relativeDay } from './tasks'

export const languageKey = 'dayflow.language'

function initialLocale(): Locale {
  try {
    if (localStorage.getItem(languageKey) === 'zh-CN') return 'zh-CN'
  } catch {
    // Storage may be disabled. Language switching still works for this visit.
  }
  return 'en'
}

// Both small catalogs are bundled so the very first render uses the selected language.
export function createDayflowI18n(locale = initialLocale()) {
  return createI18n({
    locale,
    fallbackLocale: 'en',
    locales: ['en', 'zh-CN'],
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
