import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  ArrowUpDown,
  Building2,
  CircleSlash,
  Copy,
  FileText,
  GitBranch,
  LayoutGrid,
  List,
  MoreHorizontal,
  Pencil,
  Plus,
  Rocket,
  RotateCcw,
  Sparkles,
  Trash2,
  Users,
  FlaskConical,
  Activity,
  Plug,
} from 'lucide-react'
import { statusMeta, type Asset, type Status } from '../data'
import {
  BulkBar,
  Button,
  Checkbox,
  cx,
  Empty,
  IconButton,
  Menu,
  Mono,
  PageHeader,
  Panel,
  SearchInput,
  Segmented,
  Tag,
  useToast,
} from '../components/ui'
import { AuthDrawer, AICreateDrawer, CreateAssetModal, DeleteDialog } from './AssetDialogs'
import { AssetDetailDrawer, SkillGlyph, UploadSkillModal } from './SkillDetail'

export type Kind = 'skill' | 'connector'

const copy = {
  skill: {
    title: '技能管理',
    desc: '创建企业自建 Skill，支持草稿编辑、资产管理员灰度验收、版本控制与部门/成员直连授权。',
    noun: 'Skill',
    create: '上传技能',
    ai: 'AI 创建 Skill',
    search: '搜索 Skill 名称或标识',
  },
  connector: {
    title: '连接器管理',
    desc: '接入企业远程 MCP 连接器，支持草稿编辑、资产管理员灰度验收、版本控制与部门/成员授权。',
    noun: '连接器',
    create: '新建连接器',
    ai: 'AI 创建连接器',
    search: '搜索连接器名称或标识',
  },
}

const steps: Status[] = ['draft', 'gray', 'online', 'offline']

function LifecycleTrack({ status }: { status: Status }) {
  const cur = statusMeta[status].step
  return (
    <div className="flex items-center gap-1" aria-label={`生命周期：${statusMeta[status].label}`}>
      {steps.map((s, i) => {
        const reached = i <= cur && status !== 'offline' ? true : status === 'offline' && i === 3
        const isCur = i === cur
        const tone =
          status === 'offline'
            ? 'bg-slate-400'
            : status === 'gray'
              ? 'bg-amber-400'
              : status === 'online'
                ? 'bg-emerald-500'
                : 'bg-slate-400'
        return (
          <span
            key={s}
            title={statusMeta[s].label}
            className={cx('h-1 rounded-full transition-all', isCur ? 'w-5' : 'w-2.5', reached ? tone : 'bg-ink-900/[0.08]')}
          />
        )
      })}
    </div>
  )
}

export function StatusTag({ status }: { status: Status }) {
  const m = statusMeta[status]
  return (
    <Tag tone={m.tone} dot pulse={status === 'gray'}>
      {m.label}
    </Tag>
  )
}

export function ScopeText({ a }: { a: Asset }) {
  if (a.scope.type === 'all')
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700">
        <Users className="size-3.5" />
        全员可用
      </span>
    )
  if (a.scope.type === 'none')
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-ink-400">
        <CircleSlash className="size-3.5" />
        暂未授权
      </span>
    )
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5 text-xs text-ink-700">
      <Building2 className="size-3.5 shrink-0 text-ink-400" />
      <span className="truncate">
        {a.scope.depts!.length > 1 ? `${a.scope.depts!.length} 个部门` : a.scope.depts![0]}
        {a.scope.members ? ` · ${a.scope.members} 位成员` : ''}
      </span>
    </span>
  )
}

export function AssetIcon({ a, kind }: { a: Asset; kind: Kind }) {
  if (kind === 'connector')
    return (
      <div
        className="flex size-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.15)]"
        style={{ background: a.logo }}
      >
        {a.name.slice(0, 1).toUpperCase()}
      </div>
    )
  return <SkillGlyph iconKey={a.iconKey} iconUrl={a.iconUrl} />
}

export type Actions = {
  advance: (a: Asset, to: Status) => void
  edit: (a: Asset) => void
  auth: (a: Asset) => void
  newVersion: (a: Asset) => void
  remove: (a: Asset) => void
}

export function primaryAction(a: Asset, act: Actions) {
  switch (a.status) {
    case 'draft':
      return { label: '发起灰度', icon: <FlaskConical className="size-3.5" />, run: () => act.advance(a, 'gray') }
    case 'gray':
      return { label: '全量上线', icon: <Rocket className="size-3.5" />, run: () => act.advance(a, 'online') }
    case 'online':
      return { label: '发布新版本', icon: <GitBranch className="size-3.5" />, run: () => act.newVersion(a) }
    case 'offline':
      return { label: '重新上线', icon: <RotateCcw className="size-3.5" />, run: () => act.advance(a, 'online') }
  }
}

export function moreItems(a: Asset, act: Actions) {
  const items = [
    a.status === 'draft' && { label: '编辑', icon: <Pencil />, onClick: () => act.edit(a) },
    a.status === 'draft' && { label: '跳过灰度直接上线', icon: <Rocket />, onClick: () => act.advance(a, 'online') },
    (a.status === 'online' || a.status === 'offline') && {
      label: '进入灰度',
      icon: <FlaskConical />,
      onClick: () => act.advance(a, 'gray'),
    },
    a.status !== 'online' && a.status !== 'draft' && {
      label: '发布新版本',
      icon: <GitBranch />,
      onClick: () => act.newVersion(a),
    },
    (a.status === 'online' || a.status === 'gray') && {
      label: '下线',
      icon: <CircleSlash />,
      onClick: () => act.advance(a, 'offline'),
    },
    { label: '复制标识', icon: <Copy />, onClick: () => navigator.clipboard?.writeText(a.slug), hint: a.slug.length < 14 ? a.slug : undefined },
    'divider' as const,
    { label: '删除', icon: <Trash2 />, danger: true, onClick: () => act.remove(a) },
  ]
  return items.filter(Boolean) as Parameters<typeof Menu>[0]['items']
}

function AssetCard({
  a,
  kind,
  act,
  selected,
  onSelect,
  selecting,
  onOpen,
}: {
  a: Asset
  kind: Kind
  act: Actions
  selected: boolean
  onSelect: (v: boolean) => void
  selecting: boolean
  onOpen: () => void
}) {
  const p = primaryAction(a, act)
  return (
    <article
      onClick={onOpen}
      role="button"
      tabIndex={0}
      aria-label={`查看 ${a.name} 详情`}
      onKeyDown={(e) => e.key === 'Enter' && e.target === e.currentTarget && onOpen()}
      className={cx(
        'group relative flex cursor-pointer flex-col rounded-card bg-white p-5 transition-all duration-200',
        selected ? 'shadow-[0_0_0_2px_var(--color-brand-500)]' : 'shadow-card hover:-translate-y-0.5 hover:shadow-lift',
      )}
    >
      <div
        className={cx(
          'absolute top-3 left-3 z-10 transition-opacity',
          selected || selecting ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
        )}
      >
        <Checkbox checked={selected} onChange={onSelect} label={`选择 ${a.name}`} className="shadow-sm" />
      </div>

      <header className="flex items-start gap-3">
        <AssetIcon a={a} kind={kind} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-[15px] font-semibold text-ink-900 transition-colors group-hover:text-brand-700">{a.name}</h3>
          </div>
          <div className="mt-1 flex items-center gap-1.5">
            <Mono className="truncate">{a.slug}</Mono>
            <span className="text-ink-300">·</span>
            <Mono className="text-ink-500">{a.version}</Mono>
          </div>
        </div>
        <StatusTag status={a.status} />
      </header>

      <p className="mt-3.5 line-clamp-2 min-h-[42px] text-[13px] leading-[21px] text-ink-500">{a.description || '暂无说明'}</p>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        {a.category && (
          <>
            <span className="text-xs text-ink-500">{a.category}</span>
            <span className="h-3 w-px bg-line" />
          </>
        )}
        <ScopeText a={a} />
        {a.auth && (
          <>
            <span className="h-3 w-px bg-line" />
            <span className="text-xs text-ink-500">{a.auth}</span>
          </>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-dashed border-line pt-3.5 text-[11px] text-ink-400">
        <div className="flex items-center gap-2">
          <LifecycleTrack status={a.status} />
        </div>
        <span className="flex items-center gap-1 tabular-nums">
          <Activity className="size-3" />
          {a.calls.toLocaleString()} 次调用 · {a.updatedAt}
        </span>
      </div>

      <footer className="mt-3.5 flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
        <Button
          size="sm"
          variant={a.status === 'online' ? 'secondary' : 'primary'}
          icon={p.icon}
          onClick={p.run}
          className="flex-1"
        >
          {p.label}
        </Button>
        <Button size="sm" variant="soft" icon={<Users className="size-3.5" />} onClick={() => act.auth(a)}>
          授权
        </Button>
        <Menu
          items={moreItems(a, act)}
          trigger={(open, toggle) => (
            <IconButton label="更多操作" tone="outline" onClick={toggle} className={open ? 'ring-ink-300! text-ink-900!' : ''}>
              <MoreHorizontal />
            </IconButton>
          )}
        />
      </footer>
    </article>
  )
}

function AssetTable({
  list,
  kind,
  act,
  sel,
  setSel,
  onOpen,
}: {
  list: Asset[]
  kind: Kind
  act: Actions
  sel: Set<string>
  setSel: (s: Set<string>) => void
  onOpen: (a: Asset) => void
}) {
  const all = list.length > 0 && list.every((a) => sel.has(a.id))
  const some = list.some((a) => sel.has(a.id))
  return (
    <Panel className="overflow-hidden">
      <table className="w-full text-left text-[13px]">
        <thead className="bg-canvas/70 text-xs text-ink-400">
          <tr className="[&>th]:h-10 [&>th]:px-4 [&>th]:font-medium">
            <th className="w-10">
              <Checkbox
                checked={all}
                indeterminate={!all && some}
                onChange={(v) => setSel(new Set(v ? list.map((a) => a.id) : []))}
                label="全选"
              />
            </th>
            <th>名称</th>
            <th>状态</th>
            <th>可见范围</th>
            <th className="text-right">调用量</th>
            <th>更新</th>
            <th className="w-48 text-right">操作</th>
          </tr>
        </thead>
        <tbody>
          {list.map((a) => {
            const p = primaryAction(a, act)
            const on = sel.has(a.id)
            return (
              <tr
                key={a.id}
                className={cx(
                  'border-t border-line-soft transition-colors [&>td]:px-4 [&>td]:py-3',
                  on ? 'bg-brand-25' : 'hover:bg-canvas/60',
                )}
              >
                <td>
                  <Checkbox
                    checked={on}
                    onChange={(v) => {
                      const n = new Set(sel)
                      v ? n.add(a.id) : n.delete(a.id)
                      setSel(n)
                    }}
                    label={`选择 ${a.name}`}
                  />
                </td>
                <td>
                  <button onClick={() => onOpen(a)} className="group/name flex items-center gap-3 text-left">
                    <div className="scale-90">
                      <AssetIcon a={a} kind={kind} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-ink-900 group-hover/name:text-brand-700">{a.name}</p>
                      <Mono>
                        {a.slug} · {a.version}
                      </Mono>
                    </div>
                  </button>
                </td>
                <td>
                  <div className="flex flex-col gap-1.5">
                    <StatusTag status={a.status} />
                    <LifecycleTrack status={a.status} />
                  </div>
                </td>
                <td className="max-w-48">
                  <ScopeText a={a} />
                </td>
                <td className="text-right tabular-nums text-ink-700">{a.calls.toLocaleString()}</td>
                <td className="text-ink-500">{a.updatedAt}</td>
                <td>
                  <div className="flex items-center justify-end gap-1">
                    <Button size="xs" variant="ghost" onClick={p.run} icon={p.icon} className="text-brand-700!">
                      {p.label}
                    </Button>
                    <IconButton label="授权" onClick={() => act.auth(a)}>
                      <Users />
                    </IconButton>
                    <Menu
                      items={moreItems(a, act)}
                      trigger={(_, toggle) => (
                        <IconButton label="更多操作" onClick={toggle}>
                          <MoreHorizontal />
                        </IconButton>
                      )}
                    />
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </Panel>
  )
}

function Pipeline({
  counts,
  value,
  onChange,
}: {
  counts: Record<Status | 'all', number>
  value: Status | 'all'
  onChange: (v: Status | 'all') => void
}) {
  const items: { key: Status | 'all'; label: string; dot: string; hint: string }[] = [
    { key: 'all', label: '全部', dot: 'bg-brand-500', hint: '所有资产' },
    { key: 'draft', label: '草稿', dot: 'bg-slate-400', hint: '可编辑，未开放' },
    { key: 'gray', label: '灰度中', dot: 'bg-amber-400', hint: '管理员验收中' },
    { key: 'online', label: '已上线', dot: 'bg-emerald-500', hint: '授权范围可用' },
    { key: 'offline', label: '已下线', dot: 'bg-slate-300', hint: '已停止服务' },
  ]
  return (
    <div className="mb-5 grid grid-cols-5 gap-2 rounded-[18px] bg-white/60 p-1.5 ring-1 ring-line backdrop-blur">
      {items.map((it, i) => {
        const on = value === it.key
        return (
          <button
            key={it.key}
            onClick={() => onChange(it.key)}
            className={cx(
              'group relative flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-all',
              on ? 'bg-white shadow-card' : 'hover:bg-white/70',
            )}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-xs text-ink-500">
                <span className={cx('size-1.5 rounded-full', it.dot)} />
                {it.label}
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className={cx('text-xl font-semibold tabular-nums', on ? 'text-ink-900' : 'text-ink-700')}>
                  {counts[it.key]}
                </span>
                <span className="truncate text-[11px] text-ink-400">{it.hint}</span>
              </div>
            </div>
            {i > 0 && i < 4 && (
              <ArrowRight className="absolute top-1/2 -right-[13px] z-10 size-3.5 -translate-y-1/2 rounded-full bg-canvas text-ink-300" />
            )}
            {on && <span className="absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-brand-600" />}
          </button>
        )
      })}
    </div>
  )
}

export default function AssetPage({ kind, initial }: { kind: Kind; initial: Asset[] }) {
  const t = copy[kind]
  const toast = useToast()
  const [list, setList] = useState(initial)
  const [filter, setFilter] = useState<Status | 'all'>('all')
  const [q, setQ] = useState('')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [sort, setSort] = useState<'updated' | 'calls' | 'name'>('updated')
  const [sel, setSel] = useState<Set<string>>(new Set())
  const [createOpen, setCreateOpen] = useState<null | { mode: 'create' | 'edit' | 'version'; asset?: Asset }>(null)
  const [authTarget, setAuthTarget] = useState<Asset[] | null>(null)
  const [delTarget, setDelTarget] = useState<Asset | null>(null)
  const [aiOpen, setAiOpen] = useState(false)
  const [detailId, setDetailId] = useState<string | null>(null)
  const detail = list.find((a) => a.id === detailId) ?? null

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (e.key.toLowerCase() !== 'n' || e.metaKey || e.ctrlKey || el.closest('input,textarea,[role=dialog]')) return
      setCreateOpen({ mode: 'create' })
    }
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [])

  const counts = useMemo(() => {
    const c = { all: list.length, draft: 0, gray: 0, online: 0, offline: 0 }
    list.forEach((a) => c[a.status]++)
    return c
  }, [list])

  const shown = useMemo(() => {
    const r = list.filter(
      (a) => (filter === 'all' || a.status === filter) && (!q || a.name.toLowerCase().includes(q.toLowerCase()) || a.slug.includes(q.toLowerCase())),
    )
    if (sort === 'calls') return [...r].sort((a, b) => b.calls - a.calls)
    if (sort === 'name') return [...r].sort((a, b) => a.name.localeCompare(b.name))
    return r
  }, [list, filter, q, sort])

  const update = (id: string, patch: Partial<Asset>) => setList((l) => l.map((a) => (a.id === id ? { ...a, ...patch } : a)))

  const act: Actions = {
    advance: (a, to) => {
      const prev = a.status
      update(a.id, { status: to, updatedAt: '刚刚' })
      toast({
        tone: 'success',
        title: `「${a.name}」已${to === 'gray' ? '进入灰度' : to === 'online' ? '上线' : to === 'offline' ? '下线' : '回到草稿'}`,
        desc: to === 'gray' ? '资产管理员将收到验收通知' : undefined,
        undo: () => update(a.id, { status: prev }),
      })
    },
    edit: (a) => setCreateOpen({ mode: 'edit', asset: a }),
    auth: (a) => setAuthTarget([a]),
    newVersion: (a) => setCreateOpen({ mode: 'version', asset: a }),
    remove: (a) => setDelTarget(a),
  }

  const sortLabel = { updated: '最近更新', calls: '调用量', name: '名称' }[sort]

  return (
    <>
      <PageHeader
        title={t.title}
        description={t.desc}
        actions={
          <>
            <Button icon={<Users className="size-4" />} onClick={() => setAuthTarget(list.filter((a) => a.status === 'online'))}>
              批量授权
            </Button>
            <Button icon={<Plus className="size-4" />} onClick={() => setCreateOpen({ mode: 'create' })}>
              {t.create}
            </Button>
            <Button variant="ai" icon={<Sparkles className="size-4" />} onClick={() => setAiOpen(true)}>
              {t.ai}
            </Button>
          </>
        }
      />

      <Pipeline counts={counts} value={filter} onChange={setFilter} />

      <div className="mb-4 flex items-center gap-2">
        <SearchInput value={q} onChange={setQ} placeholder={t.search} className="w-80" />
        <Menu
          align="left"
          items={(['updated', 'calls', 'name'] as const).map((k) => ({
            label: { updated: '最近更新', calls: '调用量', name: '名称' }[k],
            onClick: () => setSort(k),
            hint: sort === k ? '当前' : undefined,
          }))}
          trigger={(_, toggle) => (
            <Button icon={<ArrowUpDown className="size-3.5 text-ink-400" />} onClick={toggle}>
              {sortLabel}
            </Button>
          )}
        />
        <div className="flex-1" />
        <span className="text-[13px] text-ink-400">
          显示 <b className="font-semibold text-ink-700 tabular-nums">{shown.length}</b> / {list.length}
        </span>
        <Segmented
          value={view}
          onChange={setView}
          options={[
            { value: 'grid', label: <LayoutGrid aria-label="卡片视图" className="size-4" /> },
            { value: 'list', label: <List aria-label="列表视图" className="size-4" /> },
          ]}
        />
      </div>

      {shown.length === 0 ? (
        <Panel>
          <Empty
            icon={kind === 'skill' ? <Sparkles /> : <Plug />}
            title={q ? `没有找到与「${q}」相关的${t.noun}` : `暂无${filter === 'all' ? '' : statusMeta[filter as Status].label}${t.noun}`}
            description="试试调整筛选条件，或者让 AI 帮你快速创建一个。"
            action={
              <div className="flex gap-2">
                {(q || filter !== 'all') && (
                  <Button
                    onClick={() => {
                      setQ('')
                      setFilter('all')
                    }}
                  >
                    清除筛选
                  </Button>
                )}
                <Button variant="ai" icon={<Sparkles className="size-4" />} onClick={() => setAiOpen(true)}>
                  {t.ai}
                </Button>
              </div>
            }
          />
        </Panel>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-4">
          {shown.map((a) => (
            <AssetCard
              key={a.id}
              a={a}
              kind={kind}
              act={act}
              onOpen={() => setDetailId(a.id)}
              selecting={sel.size > 0}
              selected={sel.has(a.id)}
              onSelect={(v) => {
                const n = new Set(sel)
                v ? n.add(a.id) : n.delete(a.id)
                setSel(n)
              }}
            />
          ))}
          <button
            onClick={() => setCreateOpen({ mode: 'create' })}
            className="group flex min-h-[260px] flex-col items-center justify-center gap-2 rounded-card border border-dashed border-ink-300/70 text-ink-400 transition hover:border-brand-400 hover:bg-brand-25 hover:text-brand-700"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-white shadow-card transition group-hover:scale-105">
              <Plus className="size-5" />
            </span>
            <span className="text-sm font-medium">{t.create}</span>
            <span className="text-xs text-ink-400">或按 N 快速新建</span>
          </button>
        </div>
      ) : (
        <AssetTable list={shown} kind={kind} act={act} sel={sel} setSel={setSel} onOpen={(a) => setDetailId(a.id)} />
      )}

      <BulkBar count={sel.size} onClear={() => setSel(new Set())}>
        <Button size="sm" variant="ghost" icon={<Users className="size-3.5" />} onClick={() => setAuthTarget(list.filter((a) => sel.has(a.id)))}>
          授权
        </Button>
        <Button
          size="sm"
          variant="ghost"
          icon={<Rocket className="size-3.5" />}
          onClick={() => {
            setList((l) => l.map((a) => (sel.has(a.id) ? { ...a, status: 'online' } : a)))
            toast({ tone: 'success', title: `已上线 ${sel.size} 个${t.noun}` })
            setSel(new Set())
          }}
        >
          上线
        </Button>
        <Button
          size="sm"
          variant="ghost"
          icon={<CircleSlash className="size-3.5" />}
          onClick={() => {
            setList((l) => l.map((a) => (sel.has(a.id) ? { ...a, status: 'offline' } : a)))
            toast({ tone: 'info', title: `已下线 ${sel.size} 个${t.noun}` })
            setSel(new Set())
          }}
        >
          下线
        </Button>
      </BulkBar>

      <AssetDetailDrawer asset={detail} kind={kind} act={act} onClose={() => setDetailId(null)} />
      <CreateAssetModal
        kind={kind}
        state={kind === 'skill' && createOpen?.mode === 'create' ? null : createOpen}
        onClose={() => setCreateOpen(null)}
        onSubmit={(data, mode, base) => {
          if (mode === 'create') {
            setList((l) => [
              { ...data, id: String(Date.now()), status: 'draft', updatedAt: '刚刚', owner: '董陶雷', calls: 0, logo: '#4f46e5' },
              ...l,
            ])
            toast({ tone: 'success', title: `已创建草稿「${data.name}」`, desc: '发起灰度后由资产管理员验收' })
          } else if (base) {
            update(base.id, { ...data, status: mode === 'version' ? 'draft' : base.status, updatedAt: '刚刚' })
            toast({ tone: 'success', title: mode === 'version' ? `已创建新版本 ${data.version}` : '修改已保存' })
          }
          setCreateOpen(null)
        }}
      />
      <UploadSkillModal
        open={kind === 'skill' && createOpen?.mode === 'create'}
        onClose={() => setCreateOpen(null)}
        onSubmit={(d) => {
          setList((l) => [
            { ...d, id: String(Date.now()), version: 'v1.0.0', status: 'draft', scope: { type: 'all' }, updatedAt: '刚刚', owner: '董陶雷', calls: 0 },
            ...l,
          ])
          setCreateOpen(null)
          toast({ tone: 'success', title: `已上传技能「${d.name}」`, desc: '已保存为草稿，发起灰度后由资产管理员验收' })
        }}
      />
      <AuthDrawer
        targets={authTarget}
        noun={t.noun}
        onClose={() => setAuthTarget(null)}
        onSave={(scope) => {
          authTarget?.forEach((a) => update(a.id, { scope }))
          toast({ tone: 'success', title: `已更新 ${authTarget?.length} 个${t.noun}的授权范围` })
          setAuthTarget(null)
          setSel(new Set())
        }}
      />
      <DeleteDialog
        target={delTarget}
        noun={t.noun}
        onClose={() => setDelTarget(null)}
        onConfirm={() => {
          const a = delTarget!
          setList((l) => l.filter((x) => x.id !== a.id))
          setDelTarget(null)
          if (detailId === a.id) setDetailId(null)
          toast({ tone: 'danger', title: `已删除「${a.name}」`, undo: () => setList((l) => [a, ...l]) })
        }}
      />
      <AICreateDrawer open={aiOpen} kind={kind} onClose={() => setAiOpen(false)} />
    </>
  )
}
