import { useMemo, useState } from 'react'
import { BookOpen, Building2, Check, Eye, Info, Settings2, Upload, Users, X } from 'lucide-react'
import { departments, initialKBs, people } from '../data'
import { Avatar, Button, Checkbox, cx, PageHeader, Panel, SearchInput, Segmented, useToast } from '../components/ui'

type Perm = 'manage' | 'view' | 'upload'
const permMeta: Record<Perm, { label: string; icon: React.ReactNode; desc: string }> = {
  manage: { label: '管理', icon: <Settings2 />, desc: '为每个知识库至少选定一名非 admin 的管理员，知识冲突通知将发给具名管理员。' },
  view: { label: '查看', icon: <Eye />, desc: '可检索、预览和在对话中引用知识库内容。' },
  upload: { label: '上传', icon: <Upload />, desc: '可向知识库上传文档与维护目录，但不能修改设置。' },
}

type Grants = Record<Perm, { depts: Set<string>; people: Set<string> }>
const emptyGrants = (): Grants => ({
  manage: { depts: new Set(), people: new Set(['1000000000041']) },
  view: { depts: new Set(['Development']), people: new Set() },
  upload: { depts: new Set(), people: new Set() },
})

export default function KnowledgeAuth() {
  const toast = useToast()
  const [kbs, setKbs] = useState<Set<string>>(new Set(['k1']))
  const [perm, setPerm] = useState<Perm>('manage')
  const [dept, setDept] = useState<string | 'all'>('all')
  const [q, setQ] = useState('')
  const [grants, setGrants] = useState<Grants>(emptyGrants)
  const [dirty, setDirty] = useState(false)

  const g = grants[perm]
  const list = useMemo(() => people.filter((p) => (dept === 'all' || p.dept === dept) && (!q || p.name.includes(q) || p.id.includes(q))), [dept, q])

  const mutate = (fn: (g: Grants[Perm]) => void) => {
    const next = { ...grants, [perm]: { depts: new Set(g.depts), people: new Set(g.people) } }
    fn(next[perm])
    setGrants(next)
    setDirty(true)
  }
  const allKB = kbs.size === initialKBs.length
  const count = (p: Perm) => grants[p].depts.size + grants[p].people.size

  return (
    <div className="pb-20">
      <PageHeader title="知识库授权" description="按知识库为组织或个人分别授予查看、上传和管理权限。可同时选择多个知识库批量配置。" />

      {/* Step 1: which KBs */}
      <Panel className="mb-4 p-5">
        <div className="mb-3 flex items-center gap-3">
          <span className="flex size-6 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white">1</span>
          <h2 className="text-sm font-semibold">选择知识库</h2>
          <span className="text-xs text-ink-400">已选 {kbs.size} / {initialKBs.length}</span>
          <div className="flex-1" />
          <button onClick={() => setKbs(new Set(allKB ? [] : initialKBs.map((k) => k.id)))} className="flex items-center gap-2 text-[13px] text-ink-700">
            <Checkbox checked={allKB} indeterminate={!allKB && kbs.size > 0} onChange={() => setKbs(new Set(allKB ? [] : initialKBs.map((k) => k.id)))} />
            全选
          </button>
        </div>
        <div className="flex flex-wrap gap-2 pl-9">
          {initialKBs.map((k) => {
            const on = kbs.has(k.id)
            return (
              <button
                key={k.id}
                onClick={() => {
                  const n = new Set(kbs)
                  on ? n.delete(k.id) : n.add(k.id)
                  setKbs(n)
                }}
                className={cx(
                  'inline-flex h-9 items-center gap-2 rounded-ctl px-3 text-[13px] transition',
                  on ? 'bg-brand-50 font-medium text-brand-700 shadow-[0_0_0_1.5px_var(--color-brand-500)]' : 'bg-white text-ink-700 ring-1 ring-line hover:ring-ink-300',
                )}
              >
                {on ? <Check className="size-3.5" /> : <BookOpen className="size-3.5 text-ink-400" />}
                {k.name}
              </button>
            )
          })}
        </div>
      </Panel>

      {/* Step 2: grants */}
      <Panel className={cx('overflow-hidden transition', !kbs.size && 'pointer-events-none opacity-50')}>
        <div className="flex items-center gap-3 px-5 pt-5">
          <span className="flex size-6 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white">2</span>
          <h2 className="text-sm font-semibold">配置权限</h2>
          <div className="ml-3">
            <Segmented
              value={perm}
              onChange={setPerm}
              options={(Object.keys(permMeta) as Perm[]).map((p) => ({ value: p, label: permMeta[p].label, icon: permMeta[p].icon, count: count(p) }))}
            />
          </div>
        </div>
        <p className="mx-5 mt-4 flex items-start gap-2 rounded-xl bg-brand-25 px-3.5 py-2.5 text-[13px] text-brand-800 ring-1 ring-brand-100">
          <Info className="mt-0.5 size-4 shrink-0 text-brand-500" />
          {permMeta[perm].desc}
        </p>

        <div className="mt-4 grid grid-cols-[240px_1fr_260px] border-t border-line-soft">
          {/* Org tree */}
          <div className="border-r border-line-soft p-3">
            <p className="mb-2 px-2 text-xs font-medium text-ink-400">组织架构</p>
            {[{ k: 'all', n: '全体人员', c: people.length }, ...departments.map((d) => ({ k: d, n: d, c: people.filter((p) => p.dept === d).length }))].map((d) => {
              const isDept = d.k !== 'all'
              const granted = isDept && g.depts.has(d.k)
              return (
                <div
                  key={d.k}
                  onClick={() => setDept(d.k)}
                  className={cx(
                    'flex h-9 cursor-pointer items-center gap-2 rounded-lg px-2 text-[13px] transition',
                    dept === d.k ? 'bg-canvas font-medium text-ink-900' : 'text-ink-700 hover:bg-canvas/60',
                    isDept && 'pl-4',
                  )}
                >
                  {isDept ? (
                    <Checkbox
                      checked={granted}
                      onChange={(v) => mutate((x) => (v ? x.depts.add(d.k) : x.depts.delete(d.k)))}
                      label={`授权 ${d.n}`}
                    />
                  ) : (
                    <Users className="size-4 text-ink-400" />
                  )}
                  <span className="flex-1 truncate">{d.n}</span>
                  <span className="text-xs text-ink-400 tabular-nums">{d.c}</span>
                </div>
              )
            })}
          </div>

          {/* People */}
          <div className="min-w-0 p-4">
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className="text-[13px] font-semibold">{dept === 'all' ? '全体人员' : dept}</p>
              <SearchInput value={q} onChange={setQ} placeholder="搜索姓名或工号" className="w-56" />
            </div>
            <ul className="grid grid-cols-2 gap-1">
              {list.map((p) => {
                const viaDept = g.depts.has(p.dept)
                const on = g.people.has(p.id) || viaDept
                return (
                  <li key={p.id}>
                    <button
                      disabled={viaDept}
                      onClick={() => mutate((x) => (x.people.has(p.id) ? x.people.delete(p.id) : x.people.add(p.id)))}
                      className={cx(
                        'flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition',
                        on ? 'bg-brand-25' : 'hover:bg-canvas',
                        viaDept && 'cursor-default',
                      )}
                    >
                      <Checkbox checked={on} onChange={() => {}} className="pointer-events-none" />
                      <Avatar name={p.name} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-medium">{p.name}</p>
                        <p className="font-mono text-[11px] text-ink-400">{p.id}</p>
                      </div>
                      {viaDept && <span className="text-[11px] text-ink-400">随部门</span>}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Selected tray */}
          <div className="border-l border-line-soft bg-canvas/50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[13px] font-semibold">
                已授权「{permMeta[perm].label}」<span className="ml-1 font-normal text-ink-400">{count(perm)}</span>
              </p>
              {count(perm) > 0 && (
                <button onClick={() => mutate((x) => (x.depts.clear(), x.people.clear()))} className="text-xs text-ink-400 hover:text-rose-600">
                  清空
                </button>
              )}
            </div>
            {count(perm) === 0 ? (
              <p className="rounded-xl border border-dashed border-line px-3 py-6 text-center text-xs text-ink-400">从左侧勾选部门或人员</p>
            ) : (
              <div className="space-y-1.5">
                {[...g.depts].map((d) => (
                  <div key={d} className="flex h-9 items-center gap-2 rounded-lg bg-white px-2.5 text-[13px] ring-1 ring-line">
                    <Building2 className="size-4 text-ink-400" />
                    <span className="flex-1 truncate">{d}</span>
                    <button aria-label={`移除 ${d}`} onClick={() => mutate((x) => x.depts.delete(d))} className="text-ink-300 hover:text-ink-900">
                      <X className="size-3.5" />
                    </button>
                  </div>
                ))}
                {[...g.people].map((id) => {
                  const p = people.find((x) => x.id === id)!
                  return (
                    <div key={id} className="flex h-9 items-center gap-2 rounded-lg bg-white px-2 text-[13px] ring-1 ring-line">
                      <Avatar name={p.name} size="sm" />
                      <span className="flex-1 truncate">{p.name}</span>
                      <button aria-label={`移除 ${p.name}`} onClick={() => mutate((x) => x.people.delete(id))} className="text-ink-300 hover:text-ink-900">
                        <X className="size-3.5" />
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </Panel>

      {dirty && (
        <div className="fixed bottom-6 left-[calc(50%+124px)] z-40 flex -translate-x-1/2 animate-rise-in items-center gap-4 rounded-2xl bg-white py-2.5 pr-2.5 pl-5 shadow-pop">
          <span className="flex items-center gap-2 text-[13px] text-ink-700">
            <span className="size-2 rounded-full bg-amber-400" />
            有未保存的更改 · 将应用到 {kbs.size} 个知识库
          </span>
          <Button
            onClick={() => {
              setGrants(emptyGrants())
              setDirty(false)
            }}
          >
            放弃
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              setDirty(false)
              toast({ tone: 'success', title: '授权已保存', desc: `已同步到 ${kbs.size} 个知识库` })
            }}
          >
            保存更改
          </Button>
        </div>
      )}
    </div>
  )
}
