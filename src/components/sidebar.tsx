import { useI18n, useTranslations } from '@fictjs/i18n'
import {
  CalendarDays,
  ChevronDown,
  CircleCheckBig,
  Languages,
  Layers,
  PanelLeft,
  Plus,
  Search,
  Settings,
  Star,
  Sun,
  X,
} from 'lucide'
import { languageKey } from '~/lib/i18n'
import { views, type Planner } from '~/lib/planner'
import { isMobile } from '~/lib/hooks/is-mobile'
import { Icon } from './icon'
import { ToolButton } from './tool-button'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from './ui/input-group'
import { Kbd } from './ui/kbd'
import { ScrollArea, ScrollAreaViewport, ScrollBar } from './ui/scroll-area'
import { Separator } from './ui/separator'
import { SheetClose } from './ui/sheet'
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarItem,
  SidebarSection,
  SidebarSectionTitle,
} from './ui/sidebar'

export const narrowScreen = '(max-width: 760px)'
const navIcons = { day: Sun, upcoming: CalendarDays, important: Star, all: Layers, done: CircleCheckBig }

export function Brand() {
  return (
    <span class="brand">
      <img src="./mark.svg" width="35" height="35" alt="" />
      Dayflow
    </span>
  )
}

function SearchBox({ app }: { app: Planner }) {
  const t = useTranslations()
  return (
    <InputGroup class="search-box">
      <InputGroupAddon>
        <Icon icon={Search} size={17} />
      </InputGroupAddon>
      <InputGroupInput
        type="text"
        inputMode="search"
        placeholder={t('searchTasks')}
        aria-label={t('searchTasks')}
        value={app.query()}
        onInput={(e: Event) => app.search((e.target as HTMLInputElement).value)}
        onKeyDown={(e: KeyboardEvent) => {
          if (e.isComposing) return
          if (e.key === 'Escape') app.search('')
          if (e.key === 'Enter') {
            if (app.sidebar()) app.sidebar(false)
            else (e.target as HTMLInputElement).blur()
          }
        }}
      />
      {app.query() ? (
        <InputGroupButton
          class="icon-button"
          aria-label={t('clearSearch')}
          onClick={() => app.search('')}
        >
          <Icon icon={X} size={15} />
        </InputGroupButton>
      ) : (
        <Kbd>{/Mac|iPad|iPhone/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</Kbd>
      )}
    </InputGroup>
  )
}

function LanguagePicker() {
  const { locale, setLocale, t } = useI18n()
  async function change(event: Event) {
    const value = (event.currentTarget as HTMLSelectElement).value
    if (value !== 'en' && value !== 'zh-CN') return
    if (await setLocale(value)) {
      try {
        localStorage.setItem(languageKey, value)
      } catch {
        // Keep the selected language in memory when storage is unavailable.
      }
    }
  }
  return (
    <label class="language-picker" title={t('language')}>
      <Icon icon={Languages} size={18} />
      <select aria-label={t('language')} value={locale()} onChange={change}>
        <option value="en" lang="en">
          English
        </option>
        <option value="zh-CN" lang="zh-CN">
          简体中文
        </option>
      </select>
      <Icon icon={ChevronDown} size={15} />
    </label>
  )
}

export function Navigation({ app, mobile }: { app: Planner; mobile?: boolean }) {
  const t = useTranslations()
  function newList() {
    app.sidebar(false)
    app.editor({ kind: 'list', list: { id: '', name: '', color: 'blue' } })
  }
  const profile = () => {
    app.sidebar(false)
    app.editor({ kind: 'profile' })
  }
  return (
    <Sidebar id="sidebar" class="sidebar" aria-label={t('navTitle')}>
      <SidebarHeader class="side-header">
        <Brand />
        {mobile ? (
          <SheetClose asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t('closeSidebar')}
              class="icon-button"
            >
              <Icon icon={X} size={20} />
            </Button>
          </SheetClose>
        ) : (
          <ToolButton
            class="collapse"
            icon={PanelLeft}
            size={19}
            label={app.compact() ? t('expandSidebar') : t('collapseSidebar')}
            onClick={() => app.compact(!app.compact())}
          />
        )}
      </SidebarHeader>
      <ScrollArea class="side-scroll" type="auto">
        <ScrollAreaViewport class="side-viewport">
          <SidebarContent aria-label={t('myTasks')} class="side-nav">
            <SearchBox app={app} />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              class="icon-button mini-search"
              title={t('searchTasks')}
              aria-label={t('openSearch')}
              onClick={() => focusSearch(app)}
            >
              <Icon icon={Search} size={19} />
            </Button>
            <SidebarSection class="navigation" aria-label={t('views')}>
              {views.map((key) => (
                <SidebarItem
                  class="nav-row"
                  key={key}
                  title={t(key)}
                  aria-label={t('navCount', { name: t(key), count: app.counts()[key] })}
                  aria-current={!app.searching() && app.view() === key ? 'page' : undefined}
                  onClick={() => app.navigate(key)}
                >
                  <Icon icon={navIcons[key]} size={19} />
                  <span>{t(key)}</span>
                  <Badge class="nav-count" variant="ghost">
                    {app.counts()[key]}
                  </Badge>
                </SidebarItem>
              ))}
            </SidebarSection>
            <Separator class="side-rule" />
            <SidebarSectionTitle class="list-label">
              <h2>{t('myLists')}</h2>
              <ToolButton icon={Plus} label={t('newList')} onClick={newList} />
            </SidebarSectionTitle>
            <SidebarSection class="navigation" aria-label={t('myLists')}>
              {app.lists().map((list) => (
                <SidebarItem
                  key={list.id}
                  class="nav-row"
                  title={list.name}
                  aria-label={t('navCount', {
                    name: list.name,
                    count: app.counts()['list:' + list.id] || 0,
                  })}
                  aria-current={!app.searching() && app.selectedList() === list.id ? 'page' : undefined}
                  onClick={() => app.navigate(`list:${list.id}`)}
                >
                  <span class="marker" data-color={list.color}>
                    <i />
                  </span>
                  <span>{list.name}</span>
                  <Badge class="nav-count" variant="ghost">
                    {app.counts()['list:' + list.id] || 0}
                  </Badge>
                </SidebarItem>
              ))}
            </SidebarSection>
          </SidebarContent>
        </ScrollAreaViewport>
        {/* Keep the track mounted so observing a resize never registers a new observer mid-frame. */}
        <ScrollBar orientation="vertical" forceMount />
      </ScrollArea>
      <SidebarFooter class="side-footer">
        <LanguagePicker />
        <Button
          type="button"
          variant="ghost"
          class="profile"
          title={t('profile')}
          aria-label={t('profileLabel', { name: app.space().name })}
          onClick={profile}
        >
          <Avatar class="portrait" aria-hidden="true">
            <AvatarImage src="./avatar.svg" alt="" />
            <AvatarFallback>{app.space().name.slice(0, 1)}</AvatarFallback>
          </Avatar>
          <span class="profile-name">
            <strong>{app.space().name}</strong>
            <small>{t('workspace')}</small>
          </span>
          <Icon icon={Settings} size={18} />
        </Button>
      </SidebarFooter>
    </Sidebar>
  )
}

export function focusSearch(app: Planner) {
  if (isMobile(narrowScreen)) app.sidebar(true)
  else app.compact(false)
  requestAnimationFrame(() => {
    const input = document.querySelector<HTMLInputElement>('.sidebar .search-box input')
    input?.focus()
    input?.select()
  })
}
