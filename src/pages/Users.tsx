import { useMemo, useState } from 'react'
import {
  ArrowUpRight,
  Building2,
  Check,
  ChevronDown,
  Copy,
  Download,
  DoorOpen,
  Monitor,
  MoreHorizontal,
  Power,
  QrCode,
  RefreshCw,
  Shield,
  ShieldCheck,
  UserCheck,
  UserCog,
  Users as UsersIcon,
  X,
} from 'lucide-react'
import { members as initialMembers, orgTree, roles, type Member } from '../data'
import {
  Avatar,
  BulkBar,
  Button,
  Checkbox,
  cx,
  Drawer,
  Empty,
  IconButton,
  Menu,
  Mono,
  PageHeader,
  Panel,
  Pagination,
  SearchInput,
  Segmented,
  Switch,
  Tag,
  useToast,
} from '../components/ui'

export function FeishuMark({ className = 'size-5' }: { className?: string }) {
  return (
    <span className={cx('inline-flex items-center justify-center rounded-md bg-[linear-gradient(135deg,#00d6b9,#3370ff)] text-white', className)}>
      <svg viewBox="0 0 24 24" className="size-[62%]" fill="currentColor">
        <path d="M4 6.5c3.2 1.2 6 3.3 8.2 6l2.6-1.6c-2.4-2.6-6-4.4-10.8-4.4Zm16 3.8-9.2 5.3c-2.4 1.4-5 1.1-6.8-.6 2.2 3 6.6 4 10 2l6-3.5V10.3ZM9.5 4c2.8 1 5.1 2.9 6.7 5.5l3.4-1.9C17 5.3 13.6 4 9.5 4Z" />
      </svg>
    </span>
  )
}

function RoleChips({ list, tone }: { list: string[]; tone: 'brand' | 'sky' }) {
  if (!list.length) return <span className="text-xs text-ink-300">未分配</span>
  const short = (r: string) => r.replace('管理员', '管理')
  return (
    <div className="flex flex-wrap gap-1">
      {list.slice(0, 2).map((r) => (
        <Tag key={r} tone={tone}>
          {short(r)}
        </Tag>
      ))}
      {list.length > 2 && (
        <span title={list.slice(2).join('、')}>
          <Tag>+{list.length - 2}</Tag>
        </span>
      )}
    </div>
  )
}

export default function Users() {
  const toast = useToast()
  const [list, setList] = useState(initialMembers)
  const [dept, setDept] = useState('test-01')
  const [deptQ, setDeptQ] = useState('')
  const [sub, setSub] = useState(true)
  const [q, setQ] = useState('')
  const [svc, setSvc] = useState<'all' | 'on' | 'off' | 'inactive'>('all')
  const [sel, setSel] = useState<Set<string>>(new Set())
  const [page, setPage] = useState(1)
  const [entryOpen, setEntryOpen] = useState(false)
  const [assign, setAssign] = useState<Member[] | null>(null)

  const inDept = (m: Member) => dept === 'test-01' ? (sub ? true : m.dept === 'test-01') : m.dept === dept
  const base = list.filter(inDept)
  const shown = useMemo(
    () =>
      base.filter(
        (m) =>
          (svc === 'all' || (svc === 'on' ? m.work : svc === 'off' ? !m.work : !m.activated)) &&
          (!q || m.name.toLowerCase().includes(q.toLowerCase()) || m.phone?.includes(q)),
      ),
    [base, svc, q],
  )
  const size = 8
  const paged = shown.slice((page - 1) * size, page * size)
  const allOn = paged.length > 0 && paged.every((m) => sel.has(m.id))

  const setWork = (ids: string[], v: boolean) => {
    setList((l) => l.map((m) => (ids.includes(m.id) ? { ...m, work: v } : m)))
    toast({ tone: v ? 'success' : 'info', title: `已${v ? '开通' : '停用'} ${ids.length} 位成员的 Work 服务` })
  }

  const stats = [
    { k: 'all' as const, label: '成员', v: base.length, icon: <UsersIcon /> },
    { k: 'inactive' as const, label: '未激活', v: base.filter((m) => !m.activated).length, icon: <UserCheck />, warn: true },
    { k: 'on' as const, label: 'Work 已开通', v: base.filter((m) => m.work).length, icon: <Monitor /> },
    { k: 'off' as const, label: 'Work 未开通', v: base.filter((m) => !m.work).length, icon: <Power /> },
  ]

  return (
    <>
      <PageHeader
        title="用户管理"
        description="维护组织与成员，分别授予 Console 管理权限和 Work 使用权限。"
        actions={
          <>
            <Button icon={<DoorOpen className="size-4" />} onClick={() => setEntryOpen(true)}>
              员工入口
            </Button>
            <Button icon={<Download className="size-4" />} onClick={() => toast({ tone: 'success', title: '组织架构导出中', desc: '完成后将通过通知下载' })}>
              导出组织
            </Button>
          </>
        }
      />

      {/* Source strip */}
      <div className="mb-4 flex items-center gap-3 rounded-2xl bg-white/70 px-4 py-3 ring-1 ring-line backdrop-blur">
        <FeishuMark className="size-8" />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium text-ink-900">组织和成员由飞书同步管理</p>
          <p className="text-xs text-ink-500">角色和 Work 服务仍可在此单独管理 · 最近同步 2026/12/3 19:55</p>
        </div>
        <Tag tone="green" dot>
          同步正常
        </Tag>
        <Button size="sm" variant="ghost" icon={<RefreshCw className="size-3.5" />} onClick={() => toast({ tone: 'info', title: '已发起同步', desc: '约 30 秒后完成' })}>
          立即同步
        </Button>
        <Button size="sm" variant="link" iconRight={<ArrowUpRight className="size-3.5" />}>
          账号授权
        </Button>
      </div>

      <div className="flex gap-4">
        {/* Org tree */}
        <Panel className="w-64 shrink-0 self-start p-3">
          <p className="mb-2 px-1 text-[13px] font-semibold">组织架构</p>
          <SearchInput value={deptQ} onChange={setDeptQ} placeholder="搜索部门" />
          <div className="mt-2 space-y-0.5">
            {[{ name: orgTree.name, count: list.length, root: true }, ...orgTree.children.map((c) => ({ ...c, root: false }))]
              .filter((d) => !deptQ || d.name.toLowerCase().includes(deptQ.toLowerCase()))
              .map((d) => (
                <button
                  key={d.name}
                  onClick={() => {
                    setDept(d.name)
                    setPage(1)
                  }}
                  className={cx(
                    'flex h-9 w-full items-center gap-2 rounded-lg px-2 text-[13px] transition',
                    !d.root && 'pl-6',
                    dept === d.name ? 'bg-brand-50 font-medium text-brand-700' : 'text-ink-700 hover:bg-canvas',
                  )}
                >
                  {d.root ? <Building2 className="size-4 shrink-0" /> : <UsersIcon className={cx('size-4 shrink-0', dept === d.name ? 'text-brand-600' : 'text-ink-400')} />}
                  <span className="flex-1 truncate text-left">{d.name}</span>
                  <span className="text-xs text-ink-400 tabular-nums">{d.count}</span>
                </button>
              ))}
          </div>
          <label className="mt-3 flex items-center justify-between border-t border-line-soft px-1 pt-3 text-[13px] text-ink-700">
            包含下级部门
            <Switch checked={sub} onChange={setSub} />
          </label>
        </Panel>

        <div className="min-w-0 flex-1">
          {/* Stat filters */}
          <div className="mb-3 grid grid-cols-4 gap-3">
            {stats.map((s) => {
              const on = svc === s.k
              return (
                <button
                  key={s.k}
                  onClick={() => {
                    setSvc(s.k)
                    setPage(1)
                  }}
                  className={cx(
                    'flex items-center gap-3 rounded-2xl p-3.5 text-left transition',
                    on ? 'bg-white shadow-[0_0_0_1.5px_var(--color-brand-500)]' : 'bg-white shadow-card hover:shadow-lift',
                  )}
                >
                  <span className={cx('flex size-9 items-center justify-center rounded-xl [&_svg]:size-4', s.warn && s.v ? 'bg-amber-50 text-amber-600' : on ? 'bg-brand-600 text-white' : 'bg-canvas text-ink-500')}>
                    {s.icon}
                  </span>
                  <span>
                    <span className="block text-xs text-ink-500">{s.label}</span>
                    <span className="text-lg font-semibold tabular-nums">{s.v}</span>
                  </span>
                </button>
              )
            })}
          </div>

          <Panel className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-line-soft px-4 py-3">
              <p className="mr-2 text-[13px]">
                <b className="font-semibold">{dept}</b>
                <span className="ml-1.5 text-ink-400">{shown.length} 人</span>
              </p>
              <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1) }} placeholder="搜索姓名或手机号" className="w-60" />
              <div className="flex-1" />
              <Button icon={<Download className="size-4" />}>导出</Button>
            </div>
            {paged.length === 0 ? (
              <Empty icon={<UsersIcon />} title="没有匹配的成员" description="试试调整部门、状态或搜索关键词。" />
            ) : (
              <table className="w-full text-left text-[13px]">
                <thead className="bg-canvas/70 text-xs text-ink-400">
                  <tr className="[&>th]:h-10 [&>th]:px-4 [&>th]:font-medium">
                    <th className="w-10">
                      <Checkbox checked={allOn} indeterminate={!allOn && paged.some((m) => sel.has(m.id))} onChange={(v) => setSel(new Set(v ? paged.map((m) => m.id) : []))} label="全选" />
                    </th>
                    <th>成员</th>
                    <th>部门</th>
                    <th>账号 / 服务</th>
                    <th>Console 角色</th>
                    <th>Work 角色</th>
                    <th className="w-32 text-right">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {paged.map((m) => {
                    const on = sel.has(m.id)
                    return (
                      <tr key={m.id} className={cx('group border-t border-line-soft [&>td]:px-4 [&>td]:py-3', on ? 'bg-brand-25' : 'hover:bg-canvas/60')}>
                        <td>
                          <Checkbox
                            checked={on}
                            onChange={(v) => {
                              const n = new Set(sel)
                              v ? n.add(m.id) : n.delete(m.id)
                              setSel(n)
                            }}
                          />
                        </td>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <Avatar name={m.name} />
                              <FeishuMark className="absolute -right-1 -bottom-1 size-3.5! rounded-[4px]! ring-2 ring-white" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-ink-900">{m.name}</p>
                              <p className={cx('text-xs', m.phone ? 'font-mono text-ink-400' : 'text-ink-300')}>{m.phone ?? '未提供手机号'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="text-ink-700">{m.dept}</td>
                        <td>
                          <div className="flex flex-col items-start gap-1">
                            <Tag tone={m.activated ? 'green' : 'amber'} dot>
                              {m.activated ? '已激活' : '未激活'}
                            </Tag>
                            <span className={cx('text-[11px]', m.work ? 'text-ink-500' : 'text-ink-300')}>Work {m.work ? '已开通' : '未开通'}</span>
                          </div>
                        </td>
                        <td><RoleChips list={m.console} tone="brand" /></td>
                        <td><RoleChips list={m.workRoles} tone="sky" /></td>
                        <td>
                          <div className="flex items-center justify-end gap-1">
                            <Button size="xs" variant="soft" icon={<UserCog className="size-3.5" />} onClick={() => setAssign([m])}>
                              分配角色
                            </Button>
                            <Menu
                              items={[
                                m.work
                                  ? { label: '停用 Work 服务', icon: <Power />, onClick: () => setWork([m.id], false) }
                                  : { label: '开通 Work 服务', icon: <Monitor />, onClick: () => setWork([m.id], true) },
                                { label: '发送激活提醒', icon: <UserCheck />, disabled: m.activated, onClick: () => toast({ tone: 'success', title: `已通过飞书提醒 ${m.name} 激活账号` }) },
                                { label: '复制成员 ID', icon: <Copy />, onClick: () => navigator.clipboard?.writeText(m.id) },
                              ]}
                              trigger={(_, toggle) => (
                                <IconButton label="更多" onClick={toggle}>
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
            )}
            <div className="border-t border-line-soft px-4 py-3">
              <Pagination total={shown.length} page={page} size={size} onPage={setPage} />
            </div>
          </Panel>
        </div>
      </div>

      <BulkBar count={sel.size} onClear={() => setSel(new Set())}>
        <Button size="sm" variant="ghost" icon={<UserCog className="size-3.5" />} onClick={() => setAssign(list.filter((m) => sel.has(m.id)))}>
          分配角色
        </Button>
        <Button size="sm" variant="ghost" icon={<Monitor className="size-3.5" />} onClick={() => { setWork([...sel], true); setSel(new Set()) }}>
          开通 Work
        </Button>
        <Button size="sm" variant="ghost" icon={<Power className="size-3.5" />} onClick={() => { setWork([...sel], false); setSel(new Set()) }}>
          停用 Work
        </Button>
        <Button size="sm" variant="ghost" icon={<Download className="size-3.5" />}>
          导出
        </Button>
      </BulkBar>

      <EntryDrawer open={entryOpen} onClose={() => setEntryOpen(false)} />
      <AssignDrawer
        targets={assign}
        onClose={() => setAssign(null)}
        onSave={(c, w, work) => {
          const ids = assign!.map((m) => m.id)
          setList((l) => l.map((m) => (ids.includes(m.id) ? { ...m, console: c, workRoles: w, work } : m)))
          toast({ tone: 'success', title: `已更新 ${ids.length} 位成员的角色` })
          setAssign(null)
          setSel(new Set())
        }}
      />
    </>
  )
}

/* ---------------- Employee entry ---------------- */
function useCopy() {
  const [copied, setCopied] = useState<string | null>(null)
  return {
    copied,
    copy: (k: string, v: string) => {
      navigator.clipboard?.writeText(v)
      setCopied(k)
      setTimeout(() => setCopied(null), 1600)
    },
  }
}

function FakeQR({ seed }: { seed: string }) {
  const cells = Array.from({ length: 21 * 21 }, (_, i) => {
    const x = i % 21, y = Math.floor(i / 21)
    const finder = (a: number, b: number) => x >= a && x < a + 7 && y >= b && y < b + 7
    if (finder(0, 0) || finder(14, 0) || finder(0, 14)) {
      const lx = x % 14 === x ? x : x - 14, ly = y % 14 === y ? y : y - 14
      const r = Math.max(Math.abs(lx - 3), Math.abs(ly - 3))
      return r !== 2
    }
    return ((x * 31 + y * 17 + seed.charCodeAt((x + y) % seed.length)) * 2654435761) % 7 < 3
  })
  return (
    <div className="grid size-28 grid-cols-[repeat(21,1fr)] rounded-lg bg-white p-2 ring-1 ring-line">
      {cells.map((on, i) => <span key={i} className={on ? 'bg-ink-900' : ''} />)}
    </div>
  )
}

function EntryDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { copied, copy } = useCopy()
  const [qr, setQr] = useState<string | null>(null)
  const code = 'SV90S81L'
  const entries = [
    { k: 'console', icon: <ShieldCheck />, title: 'Console 管理员入口', desc: '分享给已分配 Console 管理角色的员工', url: `https://dev-console-enterprise.richoo.ai/?codex=${code}`, tone: 'bg-brand-50 text-brand-600' },
    { k: 'work', icon: <Monitor />, title: 'Work 员工入口', desc: '分享给使用 Desktop Work 的员工', url: `https://dev-work-enterprise.richoo.ai/?code=${code}`, tone: 'bg-sky-50 text-sky-600' },
  ]
  return (
    <Drawer open={open} onClose={onClose} width="max-w-[520px]">
      <header className="flex items-start justify-between px-6 pt-5 pb-4">
        <div>
          <h2 className="text-base font-semibold">企业员工入口</h2>
          <p className="mt-0.5 text-[13px] text-ink-500">按员工使用的产品分享对应的企业专属链接。</p>
        </div>
        <IconButton label="关闭" onClick={onClose}><X /></IconButton>
      </header>
      <div className="scroll-thin flex-1 space-y-4 overflow-y-auto px-6 pb-6">
        {/* Enterprise ticket */}
        <div className="relative overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#4338ca,#6d28d9)] p-5 text-white">
          <div className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-white/10" />
          <p className="text-xs text-white/60">企业名称</p>
          <p className="mt-0.5 text-lg font-semibold">test-01</p>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-xs text-white/60">企业 code</p>
              <p className="mt-0.5 font-mono text-2xl font-medium tracking-[0.2em]">{code}</p>
            </div>
            <button onClick={() => copy('code', code)} className="flex h-8 items-center gap-1.5 rounded-lg bg-white/15 px-3 text-[13px] font-medium backdrop-blur transition hover:bg-white/25">
              {copied === 'code' ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              {copied === 'code' ? '已复制' : '复制 code'}
            </button>
          </div>
        </div>

        {entries.map((e) => (
          <div key={e.k} className="rounded-2xl p-4 ring-1 ring-line">
            <div className="flex items-start gap-3">
              <span className={cx('flex size-9 items-center justify-center rounded-xl [&_svg]:size-[18px]', e.tone)}>{e.icon}</span>
              <div className="flex-1">
                <p className="text-sm font-semibold">{e.title}</p>
                <p className="text-xs text-ink-500">{e.desc}</p>
              </div>
              <IconButton label="二维码" onClick={() => setQr(qr === e.k ? null : e.k)} className={qr === e.k ? 'bg-brand-50 text-brand-600!' : ''}>
                <QrCode />
              </IconButton>
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-canvas p-1 pl-3">
              <Mono className="min-w-0 flex-1 truncate text-ink-700">{e.url}</Mono>
              <Button size="sm" variant={copied === e.k ? 'soft' : 'primary'} icon={copied === e.k ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} onClick={() => copy(e.k, e.url)}>
                {copied === e.k ? '已复制' : '复制链接'}
              </Button>
            </div>
            {qr === e.k && (
              <div className="mt-3 flex animate-fade-in items-center gap-4 rounded-xl bg-canvas p-3">
                <FakeQR seed={e.url} />
                <div className="text-xs leading-relaxed text-ink-500">
                  <p className="mb-1 text-[13px] font-medium text-ink-900">扫码进入</p>
                  适合在会议投屏或线下培训时分享。
                  <Button size="xs" className="mt-2" icon={<Download className="size-3" />}>下载二维码</Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </Drawer>
  )
}

/* ---------------- Assign roles ---------------- */
function AssignDrawer({ targets, onClose, onSave }: { targets: Member[] | null; onClose: () => void; onSave: (c: string[], w: string[], work: boolean) => void }) {
  const first = targets?.[0]
  const [c, setC] = useState<string[]>([])
  const [w, setW] = useState<string[]>([])
  const [work, setWork] = useState(true)
  const [key, setKey] = useState<Member[] | null>(null)
  if (targets !== key) {
    setKey(targets)
    if (targets?.length) {
      setC(targets.length === 1 ? first!.console : [])
      setW(targets.length === 1 ? first!.workRoles : [])
      setWork(targets.length === 1 ? first!.work : true)
    }
  }
  const group = (end: 'console' | 'work', value: string[], set: (v: string[]) => void) => (
    <div className="space-y-2">
      {roles.filter((r) => r.end === end).map((r) => {
        const on = value.includes(r.name)
        const disabled = end === 'work' && !work
        return (
          <button
            key={r.id}
            disabled={disabled}
            onClick={() => set(on ? value.filter((x) => x !== r.name) : [...value, r.name])}
            className={cx(
              'flex w-full items-center gap-3 rounded-xl p-3 text-left transition disabled:opacity-40',
              on ? 'bg-brand-25 shadow-[0_0_0_1.5px_var(--color-brand-500)]' : 'ring-1 ring-line hover:ring-ink-300',
            )}
          >
            <Checkbox checked={on} onChange={() => {}} className="pointer-events-none" />
            <div className="flex-1">
              <p className="text-[13px] font-medium">{r.name}</p>
              <p className="text-xs text-ink-400">{r.desc}</p>
            </div>
            <span className="text-[11px] text-ink-400 tabular-nums">{Object.values(r.perms).filter((l) => l !== 'none').length} 项权限</span>
          </button>
        )
      })}
    </div>
  )
  return (
    <Drawer open={!!targets} onClose={onClose}>
      <header className="flex items-center gap-3 border-b border-line-soft px-6 py-5">
        {targets?.length === 1 ? (
          <Avatar name={first!.name} />
        ) : (
          <span className="flex size-8 items-center justify-center rounded-full bg-brand-50 text-brand-600"><UsersIcon className="size-4" /></span>
        )}
        <div className="flex-1">
          <h2 className="text-base font-semibold">{targets?.length === 1 ? `分配角色 · ${first!.name}` : `批量分配角色 · ${targets?.length} 人`}</h2>
          <p className="text-xs text-ink-500">同一账号同端多个角色取权限并集</p>
        </div>
        <IconButton label="关闭" onClick={onClose}><X /></IconButton>
      </header>
      <div className="scroll-thin flex-1 space-y-6 overflow-y-auto px-6 py-5">
        <section>
          <h3 className="mb-3 flex items-center gap-2 text-[13px] font-semibold"><Shield className="size-4 text-brand-600" />Console 角色</h3>
          {group('console', c, setC)}
        </section>
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-[13px] font-semibold"><Monitor className="size-4 text-sky-600" />Work 服务与角色</h3>
            <label className="flex items-center gap-2 text-xs text-ink-500">
              {work ? '已开通' : '未开通'}
              <Switch checked={work} onChange={setWork} />
            </label>
          </div>
          {group('work', w, setW)}
        </section>
      </div>
      <footer className="flex items-center gap-3 border-t border-line-soft bg-canvas/60 px-6 py-3.5">
        <p className="flex-1 text-xs text-ink-500">
          Console <b className="text-ink-900">{c.length}</b> · Work <b className="text-ink-900">{work ? w.length : 0}</b> 个角色
        </p>
        <Button onClick={onClose}>取消</Button>
        <Button variant="primary" onClick={() => onSave(c, work ? w : [], work)}>保存</Button>
      </footer>
    </Drawer>
  )
}

