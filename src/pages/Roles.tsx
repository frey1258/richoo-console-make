import { Fragment, useMemo, useState } from 'react'
import { Check, Eye, LayoutGrid, Lock, Minus, Monitor, ScanSearch, Shield, Table2, Users as UsersIcon, X } from 'lucide-react'
import { consoleModules, members, roles, workModules, type Level, type Role } from '../data'
import { Avatar, Button, cx, Drawer, IconButton, Modal, PageHeader, Panel, SearchInput, Segmented, Tag } from '../components/ui'

const lvl: Record<Level, { label: string; cls: string }> = {
  manage: { label: '管理', cls: 'bg-brand-600 text-white' },
  view: { label: '查看', cls: 'bg-brand-100 text-brand-700' },
  none: { label: '无', cls: 'bg-ink-900/[0.04] text-ink-300' },
}

function LevelCell({ l }: { l: Level }) {
  return (
    <span title={lvl[l].label} className={cx('inline-flex size-7 items-center justify-center rounded-lg', lvl[l].cls)}>
      {l === 'manage' ? <Check className="size-3.5" strokeWidth={3} /> : l === 'view' ? <Eye className="size-3.5" /> : <Minus className="size-3" />}
    </span>
  )
}

function Coverage({ r, total }: { r: Role; total: number }) {
  const m = Object.values(r.perms).filter((l) => l === 'manage').length
  const v = Object.values(r.perms).filter((l) => l === 'view').length
  return (
    <div>
      <div className="flex h-1.5 overflow-hidden rounded-full bg-ink-900/[0.06]">
        <span className="bg-brand-600" style={{ width: `${(m / total) * 100}%` }} />
        <span className="bg-brand-200" style={{ width: `${(v / total) * 100}%` }} />
      </div>
      <p className="mt-1.5 text-[11px] text-ink-400 tabular-nums">管理 {m} · 查看 {v} · 共 {total} 项</p>
    </div>
  )
}

export default function Roles() {
  const [end, setEnd] = useState<'console' | 'work'>('console')
  const [view, setView] = useState<'cards' | 'matrix'>('cards')
  const [q, setQ] = useState('')
  const [detail, setDetail] = useState<{ role: Role; tab: 'perm' | 'members' } | null>(null)
  const [verify, setVerify] = useState(false)
  const mods = end === 'console' ? consoleModules : workModules
  const total = mods.flatMap((g) => g.items).length
  const list = roles.filter((r) => r.end === end && (!q || r.name.includes(q) || r.id.includes(q)))

  return (
    <>
      <PageHeader
        title="角色与权限"
        description="Console 与 Work 分端授权，同一账号同端多个角色取权限并集。"
        actions={<Button icon={<ScanSearch className="size-4" />} onClick={() => setVerify(true)}>双端权限验证</Button>}
      />

      <div className="mb-4 flex items-center gap-2">
        <Segmented
          value={end}
          onChange={setEnd}
          options={[
            { value: 'console', label: 'Console', icon: <Shield />, count: roles.filter((r) => r.end === 'console').length },
            { value: 'work', label: 'Work', icon: <Monitor />, count: roles.filter((r) => r.end === 'work').length },
          ]}
        />
        <SearchInput value={q} onChange={setQ} placeholder="搜索角色名称或 ID" className="ml-2 w-64" />
        <div className="flex-1" />
        <Segmented
          value={view}
          onChange={setView}
          options={[
            { value: 'cards', label: '角色', icon: <LayoutGrid /> },
            { value: 'matrix', label: '权限矩阵', icon: <Table2 /> },
          ]}
        />
      </div>

      {view === 'cards' ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] gap-4">
          {list.map((r) => {
            const enabled = mods.map((g) => ({ g: g.group, items: g.items.filter((i) => r.perms[i] !== 'none') })).filter((x) => x.items.length)
            const ms = members.filter((m) => (end === 'console' ? m.console : m.workRoles).includes(r.name))
            return (
              <article key={r.id} className="group flex flex-col rounded-card bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
                <header className="flex items-start gap-3">
                  <span className={cx('flex size-10 items-center justify-center rounded-xl', end === 'console' ? 'bg-brand-50 text-brand-600' : 'bg-sky-50 text-sky-600')}>
                    {end === 'console' ? <Shield className="size-5" /> : <Monitor className="size-5" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[15px] font-semibold">{r.name}</h3>
                      {r.builtin && <Tag tone="brand"><Lock className="size-3" />内置</Tag>}
                    </div>
                    <p className="mt-0.5 text-xs text-ink-500">{r.desc}</p>
                  </div>
                </header>
                <div className="mt-4"><Coverage r={r} total={total} /></div>
                <div className="mt-4 flex-1 space-y-2">
                  {enabled.map((e) => (
                    <div key={e.g} className="flex items-start gap-2 text-xs">
                      <span className="w-16 shrink-0 pt-0.5 text-ink-400">{e.g}</span>
                      <div className="flex flex-wrap gap-1">
                        {e.items.map((i) => (
                          <span key={i} className={cx('rounded-md px-1.5 py-0.5', r.perms[i] === 'manage' ? 'bg-canvas text-ink-700' : 'bg-canvas text-ink-400')}>
                            {i}{r.perms[i] === 'view' && ' · 查看'}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <footer className="mt-5 flex items-center gap-2 border-t border-dashed border-line pt-4">
                  <button onClick={() => setDetail({ role: r, tab: 'members' })} className="flex items-center gap-2 rounded-lg py-1 pr-2 text-xs text-ink-500 hover:text-ink-900">
                    <span className="flex -space-x-1.5">
                      {ms.slice(0, 4).map((m) => <Avatar key={m.id} name={m.name} size="sm" className="ring-2 ring-white" />)}
                    </span>
                    <b className="font-semibold text-ink-900 tabular-nums">{r.members}</b> 人
                  </button>
                  <div className="flex-1" />
                  <Button size="sm" variant="soft" icon={<Eye className="size-3.5" />} onClick={() => setDetail({ role: r, tab: 'perm' })}>
                    查看权限
                  </Button>
                </footer>
              </article>
            )
          })}
        </div>
      ) : (
        <Panel className="overflow-hidden">
          <table className="w-full text-[13px]">
            <thead className="bg-canvas/70 text-xs">
              <tr>
                <th className="h-12 px-5 text-left font-medium text-ink-400">功能模块</th>
                {list.map((r) => (
                  <th key={r.id} className="w-40 px-3 font-semibold text-ink-900">
                    <button onClick={() => setDetail({ role: r, tab: 'perm' })} className="hover:text-brand-700">{r.name}</button>
                    <p className="text-[11px] font-normal text-ink-400">{r.members} 人</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {mods.map((g) => (
                <Fragment key={g.group}>
                  <tr className="border-t border-line-soft">
                    <td colSpan={list.length + 1} className="bg-canvas/40 px-5 py-1.5 text-[11px] font-medium tracking-wide text-ink-400">{g.group}</td>
                  </tr>
                  {g.items.map((m) => (
                    <tr key={m} className="border-t border-line-soft hover:bg-brand-25/50">
                      <td className="px-5 py-2 text-ink-700">{m}</td>
                      {list.map((r) => (
                        <td key={r.id} className="py-2 text-center"><LevelCell l={r.perms[m]} /></td>
                      ))}
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
          <div className="flex items-center gap-4 border-t border-line-soft px-5 py-3 text-xs text-ink-500">
            {(['manage', 'view', 'none'] as Level[]).map((l) => (
              <span key={l} className="flex items-center gap-1.5"><span className="scale-75"><LevelCell l={l} /></span>{l === 'manage' ? '管理（包含查看）' : l === 'view' ? '仅查看' : '无权限'}</span>
            ))}
          </div>
        </Panel>
      )}

      <RoleDrawer state={detail} setTab={(t) => detail && setDetail({ ...detail, tab: t })} onClose={() => setDetail(null)} />
      <VerifyModal open={verify} onClose={() => setVerify(false)} />
    </>
  )
}

function RoleDrawer({ state, setTab, onClose }: { state: { role: Role; tab: 'perm' | 'members' } | null; setTab: (t: 'perm' | 'members') => void; onClose: () => void }) {
  const r = state?.role
  const mods = r?.end === 'work' ? workModules : consoleModules
  const ms = r ? members.filter((m) => (r.end === 'console' ? m.console : m.workRoles).includes(r.name)) : []
  return (
    <Drawer open={!!state} onClose={onClose}>
      {r && (
        <>
          <header className="border-b border-line-soft px-6 pt-5">
            <div className="flex items-start gap-3">
              <span className={cx('flex size-10 items-center justify-center rounded-xl', r.end === 'console' ? 'bg-brand-50 text-brand-600' : 'bg-sky-50 text-sky-600')}>
                {r.end === 'console' ? <Shield className="size-5" /> : <Monitor className="size-5" />}
              </span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold">{r.name}</h2>
                  <Tag>{r.end === 'console' ? 'Console' : 'Work'}</Tag>
                  {r.builtin && <Tag tone="brand"><Lock className="size-3" />内置</Tag>}
                </div>
                <p className="mt-0.5 text-[13px] text-ink-500">{r.desc}</p>
              </div>
              <IconButton label="关闭" onClick={onClose}><X /></IconButton>
            </div>
            <div className="mt-4 flex gap-1">
              {(['perm', 'members'] as const).map((t) => (
                <button key={t} onClick={() => setTab(t)} className={cx('relative h-9 px-3 text-[13px]', state!.tab === t ? 'font-medium text-ink-900' : 'text-ink-500 hover:text-ink-900')}>
                  {t === 'perm' ? '功能权限' : `成员 ${r.members}`}
                  {state!.tab === t && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-600" />}
                </button>
              ))}
            </div>
          </header>
          <div className="scroll-thin flex-1 overflow-y-auto px-6 py-5">
            {state!.tab === 'perm' ? (
              <div className="space-y-5">
                {r.builtin && (
                  <p className="flex items-center gap-2 rounded-xl bg-canvas px-3.5 py-2.5 text-xs text-ink-500"><Lock className="size-3.5" />内置角色的权限由系统维护，不可修改。</p>
                )}
                {mods.map((g) => (
                  <section key={g.group}>
                    <p className="mb-1.5 text-xs font-medium text-ink-400">{g.group}</p>
                    <div className="divide-y divide-line-soft rounded-xl ring-1 ring-line">
                      {g.items.map((m) => (
                        <div key={m} className="flex items-center justify-between px-4 py-2.5">
                          <span className={cx('text-[13px]', r.perms[m] === 'none' ? 'text-ink-400' : 'text-ink-900')}>{m}</span>
                          <div className="flex rounded-lg bg-ink-900/[0.04] p-0.5">
                            {(['none', 'view', 'manage'] as Level[]).map((l) => (
                              <span key={l} className={cx('rounded-md px-2.5 py-1 text-xs', r.perms[m] === l ? (l === 'none' ? 'bg-white text-ink-500 shadow-sm' : 'bg-white font-medium text-brand-700 shadow-sm') : 'text-ink-300')}>
                                {l === 'manage' ? '管理' : l === 'view' ? '查看' : '无'}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              <ul className="divide-y divide-line-soft">
                {ms.map((m) => (
                  <li key={m.id} className="flex items-center gap-3 py-2.5">
                    <Avatar name={m.name} />
                    <div className="flex-1">
                      <p className="text-[13px] font-medium">{m.name}</p>
                      <p className="text-xs text-ink-400">{m.dept}</p>
                    </div>
                    <span className="text-xs text-ink-400">{m.lastActive}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </Drawer>
  )
}

function VerifyModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [id, setId] = useState(members[2].id)
  const [q, setQ] = useState('')
  const m = members.find((x) => x.id === id)!
  const effective = (end: 'console' | 'work') => {
    const names = end === 'console' ? m.console : m.workRoles
    const rs = roles.filter((r) => r.end === end && names.includes(r.name))
    const mods = end === 'console' ? consoleModules : workModules
    return mods.flatMap((g) => g.items).map((mod) => {
      const best = rs.reduce<{ l: Level; from?: string }>((acc, r) => {
        const l = r.perms[mod]
        const rank = { none: 0, view: 1, manage: 2 }
        return rank[l] > rank[acc.l] ? { l, from: r.name } : acc
      }, { l: 'none' })
      return { mod, ...best }
    })
  }
  const filtered = useMemo(() => members.filter((x) => !q || x.name.includes(q)), [q])
  const Col = ({ end }: { end: 'console' | 'work' }) => {
    const rows = effective(end)
    const on = end === 'console' ? m.console : m.workRoles
    return (
      <div className="min-w-0 rounded-2xl ring-1 ring-line">
        <div className="flex items-center gap-2 border-b border-line-soft px-4 py-3">
          {end === 'console' ? <Shield className="size-4 text-brand-600" /> : <Monitor className="size-4 text-sky-600" />}
          <p className="text-[13px] font-semibold">{end === 'console' ? 'Console' : 'Work'}</p>
          <span className="ml-auto text-xs text-ink-400">{on.length ? on.join(' ∪ ') : '无角色'}</span>
        </div>
        {end === 'work' && !m.work ? (
          <p className="p-6 text-center text-xs text-ink-400">该成员未开通 Work 服务</p>
        ) : (
          <ul className="max-h-80 divide-y divide-line-soft overflow-y-auto">
            {rows.map((r) => (
              <li key={r.mod} className="flex items-center gap-2 px-4 py-2 text-[13px]">
                <span className="scale-75"><LevelCell l={r.l} /></span>
                <span className={cx('flex-1', r.l === 'none' && 'text-ink-300')}>{r.mod}</span>
                {r.from && <span className="text-[11px] text-ink-400">来自 {r.from}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  }
  return (
    <Modal open={open} onClose={onClose} title="双端权限验证" description="选择成员，查看其在 Console 与 Work 中合并后的实际权限及来源角色。" icon={<ScanSearch />} width="max-w-4xl">
      <div className="grid grid-cols-[200px_1fr_1fr] gap-4">
        <div>
          <SearchInput value={q} onChange={setQ} placeholder="搜索成员" />
          <ul className="scroll-thin mt-2 max-h-96 space-y-0.5 overflow-y-auto">
            {filtered.map((x) => (
              <li key={x.id}>
                <button onClick={() => setId(x.id)} className={cx('flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13px]', x.id === id ? 'bg-brand-50 font-medium text-brand-700' : 'hover:bg-canvas')}>
                  <Avatar name={x.name} size="sm" />
                  <span className="flex-1 truncate">{x.name}</span>
                  <UsersIcon className="size-3 text-ink-300" />
                </button>
              </li>
            ))}
          </ul>
        </div>
        <Col end="console" />
        <Col end="work" />
      </div>
    </Modal>
  )
}
