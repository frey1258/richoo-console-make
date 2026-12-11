import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  Bell,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CornerDownLeft,
  FolderOpen,
  KeyRound,
  Link2,
  Palette,
  Plug,
  Search,
  Settings,
  Shield,
  SlidersHorizontal,
  Sparkles,
  UserPlus,
  Users,
  ChartNoAxesColumn,
} from 'lucide-react'
import { cx, Kbd } from './ui'

export type PageKey =
  | 'users'
  | 'join'
  | 'accounts'
  | 'roles'
  | 'skills'
  | 'connectors'
  | 'knowledge'
  | 'knowledge-auth'
  | 'knowledge-detail'
  | 'archive'
  | 'seats'
  | 'quota'
  | 'spec'

type NavItem = { key: PageKey; label: string; icon: ReactNode; soon?: boolean }
export const nav: { group: string; items: NavItem[] }[] = [
  {
    group: '用户中心',
    items: [
      { key: 'users', label: '用户管理', icon: <Users />, soon: true },
      { key: 'join', label: '加入申请', icon: <UserPlus />, soon: true },
      { key: 'accounts', label: '账号授权', icon: <Link2 />, soon: true },
      { key: 'roles', label: '角色与权限', icon: <Shield />, soon: true },
    ],
  },
  {
    group: 'AI 资产中心',
    items: [
      { key: 'skills', label: '技能管理', icon: <Sparkles /> },
      { key: 'connectors', label: '连接器管理', icon: <Plug /> },
    ],
  },
  {
    group: '企业知识库',
    items: [
      { key: 'knowledge', label: '知识库', icon: <BookOpen /> },
      { key: 'knowledge-auth', label: '知识库授权', icon: <KeyRound /> },
      { key: 'archive', label: '项目资料库', icon: <FolderOpen /> },
    ],
  },
  {
    group: '用量与计费',
    items: [
      { key: 'seats', label: '坐席和积分', icon: <ChartNoAxesColumn />, soon: true },
      { key: 'quota', label: '额度管理', icon: <SlidersHorizontal />, soon: true },
    ],
  },
  { group: '设计', items: [{ key: 'spec', label: '设计规范', icon: <Palette /> }] },
]

export const pageTrail: Record<PageKey, string[]> = Object.fromEntries(
  nav.flatMap((g) => g.items.map((i) => [i.key, [g.group, i.label]])),
) as Record<PageKey, string[]>
pageTrail['knowledge-detail'] = ['企业知识库', '知识库', '1212']

function Logo() {
  return (
    <div className="flex items-center text-[26px] font-extrabold tracking-tight text-ink-900">
      RIC
      <span className="relative mx-[1px] inline-block">
        H
        <span className="absolute top-1/2 right-[-2px] left-[-2px] h-[3px] -translate-y-1/2 rounded bg-[linear-gradient(90deg,#f43f5e,#f59e0b,#10b981,#3b82f6,#8b5cf6)]" />
      </span>
      OO
    </div>
  )
}

export function Sidebar({ page, go }: { page: PageKey; go: (p: PageKey) => void }) {
  const active = page === 'knowledge-detail' ? 'knowledge' : page
  return (
    <aside className="scroll-thin sticky top-0 flex h-screen w-[248px] shrink-0 flex-col overflow-y-auto border-r border-line bg-white/70 px-3 pb-6 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between px-3">
        <Logo />
        <button aria-label="收起侧栏" className="rounded-md p-1 text-ink-400 hover:bg-ink-900/5 hover:text-ink-900">
          <ChevronLeft className="size-4" />
        </button>
      </div>
      {nav.map((g) => (
        <div key={g.group} className="mt-4">
          <p className="mb-1 px-3 text-[11px] font-medium tracking-wide text-ink-400">{g.group}</p>
          {g.items.map((it) => {
            const on = it.key === active
            return (
              <button
                key={it.key}
                onClick={() => go(it.key)}
                className={cx(
                  'relative flex h-10 w-full items-center gap-3 rounded-xl px-3 text-sm transition-colors [&>svg]:size-[18px]',
                  on
                    ? 'bg-white font-semibold text-ink-900 shadow-card [&>svg]:text-brand-600'
                    : 'text-ink-700 hover:bg-ink-900/[0.04] [&>svg]:text-ink-400',
                )}
              >
                {on && <span className="absolute top-2.5 -left-3 h-5 w-[3px] rounded-r bg-brand-600" />}
                {it.icon}
                <span className="flex-1 text-left">{it.label}</span>
                {it.soon && <span className="text-[11px] text-ink-300">待开发</span>}
              </button>
            )
          })}
        </div>
      ))}
    </aside>
  )
}

export function Topbar({ page, onSearch }: { page: PageKey; onSearch: () => void }) {
  const trail = ['RICHOO 控制台', ...pageTrail[page]]
  return (
    <div className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 px-8 backdrop-blur-md">
      <nav aria-label="面包屑" className="flex items-center gap-1.5 text-[13px] text-ink-400">
        {trail.map((t, i) => (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="size-3.5 text-ink-300" />}
            <span className={i === trail.length - 1 ? 'font-medium text-ink-900' : ''}>{t}</span>
          </span>
        ))}
      </nav>
      <div className="flex items-center gap-1.5">
        <button
          onClick={onSearch}
          className="flex h-9 w-56 items-center gap-2 rounded-full bg-white/80 px-3.5 text-[13px] text-ink-400 ring-1 ring-line transition hover:ring-ink-300"
        >
          <Search className="size-4" />
          <span className="flex-1 text-left">快速搜索…</span>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </button>
        <button aria-label="通知" className="relative flex size-9 items-center justify-center rounded-full text-ink-500 hover:bg-white">
          <Bell className="size-[18px]" />
          <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white ring-2 ring-canvas">
            11
          </span>
        </button>
        <button aria-label="设置" className="flex size-9 items-center justify-center rounded-full text-ink-500 hover:bg-white">
          <Settings className="size-[18px]" />
        </button>
        <span className="ml-1 flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-sky-500 text-sm font-semibold text-white ring-2 ring-white">
          董
        </span>
      </div>
    </div>
  )
}

export function CommandPalette({ open, onClose, go }: { open: boolean; onClose: () => void; go: (p: PageKey) => void }) {
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const items = useMemo(
    () =>
      nav
        .flatMap((g) => g.items.filter((i) => !i.soon).map((i) => ({ ...i, group: g.group })))
        .filter((i) => !q || i.label.includes(q) || i.group.includes(q)),
    [q],
  )
  useEffect(() => {
    if (open) {
      setQ('')
      setIdx(0)
      setTimeout(() => inputRef.current?.focus(), 10)
    }
  }, [open])
  if (!open) return null
  const pick = (k: PageKey) => {
    go(k)
    onClose()
  }
  return (
    <div className="fixed inset-0 z-[60] flex justify-center pt-[14vh]">
      <div className="absolute inset-0 animate-fade-in bg-ink-900/25 backdrop-blur-[3px]" onClick={onClose} />
      <div className="relative h-fit w-full max-w-lg animate-pop-in overflow-hidden rounded-panel bg-white shadow-pop">
        <div className="flex items-center gap-3 border-b border-line-soft px-4">
          <Search className="size-4 text-ink-400" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setIdx(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') setIdx((i) => Math.min(i + 1, items.length - 1))
              if (e.key === 'ArrowUp') setIdx((i) => Math.max(i - 1, 0))
              if (e.key === 'Enter' && items[idx]) pick(items[idx].key)
              if (e.key === 'Escape') onClose()
            }}
            placeholder="搜索页面、技能、连接器…"
            className="h-13 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-300 focus-visible:outline-none"
          />
          <Kbd>Esc</Kbd>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {items.length === 0 && <p className="py-8 text-center text-sm text-ink-400">没有匹配的结果</p>}
          {items.map((it, i) => (
            <button
              key={it.key}
              onMouseEnter={() => setIdx(i)}
              onClick={() => pick(it.key)}
              className={cx(
                'flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm [&>svg]:size-4',
                i === idx ? 'bg-brand-50 text-brand-800 [&>svg]:text-brand-600' : 'text-ink-700 [&>svg]:text-ink-400',
              )}
            >
              {it.icon}
              <span className="flex-1">{it.label}</span>
              <span className="text-xs text-ink-400">{it.group}</span>
              {i === idx && <CornerDownLeft className="size-3.5 text-brand-500" />}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4 border-t border-line-soft bg-canvas/60 px-4 py-2 text-[11px] text-ink-400">
          <span className="flex items-center gap-1">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd> 选择
          </span>
          <span className="flex items-center gap-1">
            <Kbd>↵</Kbd> 打开
          </span>
        </div>
      </div>
    </div>
  )
}
