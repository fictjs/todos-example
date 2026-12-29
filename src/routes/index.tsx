import { onDestroy, onMount } from 'fict'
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
            aria-label="打开侧栏"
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
          aria-label="打开搜索"
          onClick={openSearch}
        >
          <Icon icon={Search} size={21} />
        </Button>
      </header>
      <SheetContent onCloseAutoFocus={close} side="left" class="nav-sheet" aria-modal="true">
        <SheetTitle class="sr-only">任务导航</SheetTitle>
        <SheetDescription class="sr-only">搜索任务、切换清单或编辑个人设置</SheetDescription>
        <Navigation app={app} mobile />
      </SheetContent>
    </Sheet>
  )
}

function Workspace() {
  const app = createPlanner(useToast())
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
            <AlertDescription>本地存储不可用，当前改动仅保留到关闭或刷新页面。</AlertDescription>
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

export default function HomePage() {
  return (
    <ToastProvider>
      <TooltipProvider delayDuration={450}>
        <Workspace />
      </TooltipProvider>
      <ToastViewport aria-label="任务通知" />
    </ToastProvider>
  )
}
