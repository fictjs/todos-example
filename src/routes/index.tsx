import { I18nProvider, useI18n, useTranslations } from '@fictjs/i18n'
import { useDocumentLocale } from '@fictjs/i18n/browser'
import { createDayflowI18n } from '~/lib/i18n'
import { createEffect, onDestroy, onMount } from 'fict'
import { createSignal } from 'fict/advanced'
import { Menu, Search } from 'lucide'
import { isMobile, subscribeIsMobile } from '~/lib/hooks/is-mobile'
import { createPlanner, type Planner } from '~/lib/planner'
import { Navigation, Brand, focusSearch, narrowScreen } from '~/components/sidebar'
import { CoverBanner } from '~/components/cover'
import { QuickAdd } from '~/components/quick-add'
import { TaskListView } from '~/components/task-list'
import { EditorDialog } from '~/components/editors'
import { Icon } from '~/components/icon'
import { Alert, AlertDescription } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '~/components/ui/sheet'
import { ToastProvider, ToastViewport, useToast } from '~/components/ui/toast'
import { TooltipProvider } from '~/components/ui/tooltip'

export const route = { ssr: false }

function MobileNavigation({ app }: { app: Planner }) {
  const t = useTranslations()
  let searchTrigger: HTMLElement | null = null
  const openSearch = (event: MouseEvent) => {
    searchTrigger = event.currentTarget as HTMLElement
    focusSearch(app)
  }
  const close = (event: Event) => {
    if (app.editor() || searchTrigger) event.preventDefault()
    if (!app.editor()) searchTrigger?.focus({ preventScroll: true })
    searchTrigger = null
  }
  return (
    <Sheet open={app.sidebar} onOpenChange={app.sidebar}>
      <header class="mobile-bar">
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            class="icon-button"
            type="button"
            id="sidebar-trigger"
            aria-label={t('openSidebar')}
          >
            <Icon icon={Menu} size={22} />
          </Button>
        </SheetTrigger>
        <Brand />
        <Button
          variant="ghost"
          size="icon"
          type="button"
          class="icon-button"
          aria-label={t('openSearch')}
          onClick={openSearch}
        >
          <Icon icon={Search} size={21} />
        </Button>
      </header>
      <SheetContent
        onCloseAutoFocus={close}
        side="left"
        class="nav-sheet"
        aria-modal="true"
        showCloseButton={false}
      >
        <SheetTitle class="sr-only">{t('navTitle')}</SheetTitle>
        <SheetDescription class="sr-only">{t('navDescription')}</SheetDescription>
        <Navigation app={app} mobile />
      </SheetContent>
    </Sheet>
  )
}

function Workspace() {
  const { t, locale } = useI18n()
  const app = createPlanner(useToast(), t, locale)
  const mobile = createSignal(isMobile(narrowScreen))
  const unsubscribe = subscribeIsMobile((value) => {
    if (!value) app.sidebar(false)
    mobile(value)
  }, narrowScreen)
  function shortcuts(event: KeyboardEvent) {
    if (event.defaultPrevented || event.isComposing || app.editor()) return
    if (event.key === 'Escape' && !app.sidebar() && app.searching()) app.search('')
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      focusSearch(app)
    }
  }
  onMount(() => window.addEventListener('keydown', shortcuts))
  onDestroy(() => {
    window.removeEventListener('keydown', shortcuts)
    unsubscribe()
  })
  return (
    <div class="workspace" data-compact={app.compact()}>
      {mobile() ? <MobileNavigation app={app} /> : <Navigation app={app} />}
      <main>
        {!app.writable() && (
          <Alert class="warning">
            <AlertDescription>{t('storageWarning')}</AlertDescription>
          </Alert>
        )}
        <CoverBanner app={app} />
        <QuickAdd app={app} />
        <TaskListView app={app} />
      </main>
      {app.editor() && <EditorDialog app={app} />}
    </div>
  )
}

function Dayflow() {
  const t = useTranslations()
  useDocumentLocale()
  createEffect(() => {
    document.title = t('pageTitle')
  })
  return (
    <ToastProvider closeLabel={t('closeToast')}>
      <TooltipProvider delayDuration={450}>
        <Workspace />
      </TooltipProvider>
      <ToastViewport aria-label={t('notifications')} />
    </ToastProvider>
  )
}

export default function HomePage() {
  const i18n = createDayflowI18n()
  onDestroy(() => i18n.dispose())
  return (
    <I18nProvider value={i18n}>
      <Dayflow />
    </I18nProvider>
  )
}
