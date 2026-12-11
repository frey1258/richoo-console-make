import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowUp,
  Building2,
  Check,
  CheckCircle2,
  CircleSlash,
  FileCode2,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  Paperclip,
  Plus,
  Radar,
  Settings2,
  ShieldCheck,
  Sparkles,
  Trash2,
  TriangleAlert,
  User,
  Users,
  Wrench,
  X,
} from 'lucide-react'
import { departments, people, type Asset } from '../data'
import {
  Avatar,
  Button,
  Checkbox,
  cx,
  Drawer,
  Field,
  IconButton,
  Mono,
  Modal,
  SearchInput,
  Segmented,
  Tag,
  TextArea,
  TextInput,
} from '../components/ui'
import type { Kind } from './AssetPage'

type Scope = Asset['scope']

/* ---------- Choice card (radio) ---------- */
function Choice({
  on,
  onClick,
  icon,
  title,
  desc,
}: {
  on: boolean
  onClick: () => void
  icon: React.ReactNode
  title: string
  desc: string
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onClick}
      className={cx(
        'relative flex items-start gap-3 rounded-xl p-3.5 text-left transition-all',
        on ? 'bg-brand-25 shadow-[0_0_0_1.5px_var(--color-brand-500)]' : 'bg-white ring-1 ring-line hover:ring-ink-300',
      )}
    >
      <span
        className={cx(
          'flex size-8 shrink-0 items-center justify-center rounded-lg [&_svg]:size-4',
          on ? 'bg-brand-600 text-white' : 'bg-canvas text-ink-500',
        )}
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-[13px] font-medium text-ink-900">{title}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-ink-400">{desc}</span>
      </span>
      {on && (
        <span className="absolute top-2.5 right-2.5 flex size-4 items-center justify-center rounded-full bg-brand-600 text-white">
          <Check className="size-2.5" strokeWidth={3} />
        </span>
      )}
    </button>
  )
}

function ScopePicker({ scope, setScope }: { scope: Scope; setScope: (s: Scope) => void }) {
  const depts = scope.depts ?? []
  return (
    <div className="space-y-4">
      <div role="radiogroup" className="grid grid-cols-3 gap-2.5">
        <Choice on={scope.type === 'all'} onClick={() => setScope({ type: 'all' })} icon={<Globe />} title="全员可用" desc="企业内所有成员" />
        <Choice
          on={scope.type === 'dept'}
          onClick={() => setScope({ type: 'dept', depts: depts.length ? depts : [departments[0]] })}
          icon={<Building2 />}
          title="指定范围"
          desc="按部门或成员开放"
        />
        <Choice on={scope.type === 'none'} onClick={() => setScope({ type: 'none' })} icon={<Lock />} title="暂不开放" desc="仅管理员可见" />
      </div>
      {scope.type === 'dept' && (
        <div className="animate-fade-in rounded-xl bg-canvas p-4">
          <p className="mb-2.5 text-xs font-medium text-ink-500">选择部门（含子部门）</p>
          <div className="flex flex-wrap gap-2">
            {departments.map((d) => {
              const on = depts.includes(d)
              return (
                <button
                  key={d}
                  onClick={() =>
                    setScope({ ...scope, depts: on ? depts.filter((x) => x !== d) : [...depts, d] })
                  }
                  className={cx(
                    'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] transition',
                    on ? 'bg-brand-600 text-white' : 'bg-white text-ink-700 ring-1 ring-line hover:ring-ink-300',
                  )}
                >
                  {on ? <Check className="size-3.5" /> : <Plus className="size-3.5 text-ink-400" />}
                  {d}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

/* ---------- Create / Edit / New version ---------- */
type FormData = Pick<Asset, 'name' | 'slug' | 'version' | 'description' | 'scope' | 'auth'>

export function CreateAssetModal({
  kind,
  state,
  onClose,
  onSubmit,
}: {
  kind: Kind
  state: null | { mode: 'create' | 'edit' | 'version'; asset?: Asset }
  onClose: () => void
  onSubmit: (d: FormData, mode: 'create' | 'edit' | 'version', base?: Asset) => void
}) {
  const noun = kind === 'skill' ? 'Skill' : '连接器'
  const sections =
    kind === 'skill'
      ? [
          { key: 'basic', label: '基本信息', icon: <Settings2 /> },
          { key: 'content', label: '技能内容', icon: <FileCode2 /> },
          { key: 'scope', label: '开放范围', icon: <Users /> },
        ]
      : [
          { key: 'basic', label: '基本信息', icon: <Settings2 /> },
          { key: 'conn', label: '连接配置', icon: <Radar /> },
          { key: 'scope', label: '开放范围', icon: <Users /> },
        ]
  const [step, setStep] = useState(0)
  const [d, setD] = useState<FormData>({ name: '', slug: '', version: 'v1.0.0', description: '', scope: { type: 'all' }, auth: '免认证' })
  const [url, setUrl] = useState('')
  const [transport, setTransport] = useState<'http' | 'sse'>('http')
  const [probe, setProbe] = useState<'idle' | 'loading' | 'ok'>('idle')
  const [content, setContent] = useState('')
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    if (!state) return
    setStep(0)
    setTouched(false)
    setProbe('idle')
    const a = state.asset
    if (a) {
      const bump = a.version.replace(/(\d+)$/, (m) => String(Number(m) + 1))
      setD({ name: a.name, slug: a.slug, version: state.mode === 'version' ? bump : a.version, description: a.description, scope: a.scope, auth: a.auth })
      setUrl(kind === 'connector' ? `https://mcp.${a.slug}.com/mcp` : '')
      setContent('# 角色\n你是一名资深测试工程师……\n\n# 步骤\n1. 读取原始数据\n2. 校验并汇总')
    } else {
      setD({ name: '', slug: '', version: 'v1.0.0', description: '', scope: { type: 'all' }, auth: '免认证' })
      setUrl('')
      setContent('')
    }
  }, [state, kind])

  const slugErr = !d.slug ? '请填写标识' : !/^[a-z][a-z0-9_-]{1,79}$/.test(d.slug) ? '以小写字母开头，仅含小写字母、数字、_、-，2–80 字符' : ''
  const nameErr = !d.name ? `请填写${noun}名称` : ''
  const urlErr = kind === 'connector' && !/^https?:\/\/.+/.test(url) ? '请输入以 http(s):// 开头的完整地址' : ''
  const done = [!slugErr && !nameErr, kind === 'skill' ? content.length > 0 : !urlErr, true]
  const isLast = step === sections.length - 1

  const title = state?.mode === 'edit' ? `编辑${noun}` : state?.mode === 'version' ? '发布新版本' : kind === 'skill' ? '手动创建 Skill' : '新建连接器'

  return (
    <Modal open={!!state} onClose={onClose} width="max-w-[880px]" bare>
      <div className="flex min-h-[600px] flex-1 overflow-hidden">
        {/* Left rail */}
        <nav className="flex w-56 shrink-0 flex-col border-r border-line-soft bg-canvas/70 p-4">
          <p className="px-2 text-base font-semibold text-ink-900">{title}</p>
          {state?.asset && (
            <p className="mt-1 px-2">
              <Mono>
                {state.asset.slug} · {state.asset.version}
                {state.mode === 'version' && ` → ${d.version}`}
              </Mono>
            </p>
          )}
          <ol className="mt-6 space-y-1">
            {sections.map((s, i) => (
              <li key={s.key}>
                <button
                  onClick={() => setStep(i)}
                  className={cx(
                    'flex h-10 w-full items-center gap-2.5 rounded-xl px-2.5 text-[13px] transition',
                    step === i ? 'bg-white font-medium text-ink-900 shadow-card' : 'text-ink-500 hover:bg-white/60',
                  )}
                >
                  <span
                    className={cx(
                      'flex size-5 items-center justify-center rounded-full text-[11px] font-semibold',
                      done[i] && i !== step
                        ? 'bg-emerald-500 text-white'
                        : step === i
                          ? 'bg-brand-600 text-white'
                          : 'bg-ink-900/[0.06] text-ink-500',
                    )}
                  >
                    {done[i] && i !== step ? <Check className="size-3" strokeWidth={3} /> : i + 1}
                  </span>
                  {s.label}
                </button>
              </li>
            ))}
          </ol>
          <div className="mt-auto rounded-xl bg-white p-3 text-xs leading-relaxed text-ink-500 ring-1 ring-line">
            <p className="mb-1 flex items-center gap-1.5 font-medium text-ink-700">
              <ShieldCheck className="size-3.5 text-brand-600" />
              保存为草稿
            </p>
            新建内容默认为草稿，发起灰度后由资产管理员验收再上线。
          </div>
        </nav>

        {/* Content */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between px-7 pt-5">
            <div>
              <p className="text-xs text-ink-400">
                第 {step + 1} 步 / 共 {sections.length} 步
              </p>
              <h3 className="mt-0.5 text-lg font-semibold text-ink-900">{sections[step].label}</h3>
            </div>
            <IconButton label="关闭" onClick={onClose}>
              <X />
            </IconButton>
          </header>
          <div className="scroll-thin flex-1 space-y-5 overflow-y-auto px-7 py-5" key={step}>
            {sections[step].key === 'basic' && (
              <div className="animate-fade-in space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <Field label={`${noun}名称`} required error={touched ? nameErr : ''}>
                    <TextInput value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} placeholder={kind === 'skill' ? '例如：会议纪要整理' : '例如：GitHub'} invalid={touched && !!nameErr} />
                  </Field>
                  <Field
                    label="标识"
                    required
                    error={touched || d.slug ? slugErr : ''}
                    hint="小写字母开头，可用 a-z 0-9 _ -"
                    extra={state?.mode !== 'create' && <Tag tone="slate">不可修改</Tag>}
                  >
                    <TextInput
                      value={d.slug}
                      disabled={state?.mode !== 'create'}
                      onChange={(e) => setD({ ...d, slug: e.target.value })}
                      placeholder="meeting-minutes"
                      className="font-mono text-[13px] disabled:bg-canvas disabled:text-ink-500"
                      invalid={(touched || !!d.slug) && !!slugErr}
                    />
                  </Field>
                </div>
                {state?.mode === 'version' && (
                  <Field label="版本号" hint="遵循语义化版本，发布后进入草稿状态">
                    <TextInput value={d.version} onChange={(e) => setD({ ...d, version: e.target.value })} className="w-40 font-mono text-[13px]" />
                  </Field>
                )}
                <Field label="说明" extra={<span className="text-xs text-ink-300 tabular-nums">{d.description.length}/200</span>} hint="简要描述能力与适用场景，将展示给使用者">
                  <TextArea value={d.description} maxLength={200} onChange={(e) => setD({ ...d, description: e.target.value })} placeholder="它能帮用户做什么？" />
                </Field>
              </div>
            )}

            {sections[step].key === 'content' && (
              <div className="animate-fade-in space-y-5">
                <Field label="SKILL.md" required hint="支持 Markdown。描述角色、步骤、输出格式与约束。">
                  <div className="overflow-hidden rounded-ctl ring-1 ring-line focus-within:ring-2 focus-within:ring-brand-500">
                    <div className="flex items-center gap-2 border-b border-line-soft bg-canvas px-3 py-1.5 text-xs text-ink-400">
                      <FileCode2 className="size-3.5" /> SKILL.md
                      <span className="ml-auto tabular-nums">{content.split('\n').length} 行</span>
                    </div>
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder={'# 角色\n你是……\n\n# 步骤\n1. …'}
                      className="block h-64 w-full resize-none bg-white p-3 font-mono text-[13px] leading-relaxed outline-none placeholder:text-ink-300 focus-visible:outline-none"
                    />
                  </div>
                </Field>
              </div>
            )}

            {sections[step].key === 'conn' && (
              <div className="animate-fade-in space-y-5">
                <Field label="服务地址" required error={touched || url ? urlErr : ''} hint="填写完整地址，系统不会回显已有地址或凭据。">
                  <div className="flex gap-2">
                    <TextInput
                      value={url}
                      onChange={(e) => {
                        setUrl(e.target.value)
                        setProbe('idle')
                      }}
                      placeholder="https://mcp.example.com/mcp"
                      className="font-mono text-[13px]"
                      invalid={(touched || !!url) && !!urlErr}
                    />
                    <Button
                      icon={probe === 'ok' ? <CheckCircle2 className="size-4 text-emerald-600" /> : <Radar className="size-4" />}
                      loading={probe === 'loading'}
                      disabled={!!urlErr}
                      onClick={() => {
                        setProbe('loading')
                        setTimeout(() => setProbe('ok'), 1200)
                      }}
                    >
                      {probe === 'ok' ? '已连通' : '探测连接'}
                    </Button>
                  </div>
                </Field>
                {probe === 'ok' && (
                  <div className="animate-pop-in rounded-xl bg-emerald-50/60 p-3.5 ring-1 ring-emerald-100">
                    <p className="flex items-center gap-1.5 text-[13px] font-medium text-emerald-800">
                      <CheckCircle2 className="size-4" /> 连接成功 · 发现 6 个工具 · 响应 182ms
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {['search_docs', 'get_library', 'resolve_id', 'list_events', 'create_event', 'delete_event'].map((t) => (
                        <span key={t} className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 font-mono text-[11px] text-ink-700 ring-1 ring-emerald-100">
                          <Wrench className="size-3 text-emerald-600" />
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <Field label="传输协议">
                  <Segmented
                    value={transport}
                    onChange={setTransport}
                    options={[
                      { value: 'http', label: 'Streamable HTTP' },
                      { value: 'sse', label: 'SSE' },
                    ]}
                  />
                </Field>
                <Field label="认证方式">
                  <div role="radiogroup" className="grid grid-cols-2 gap-2.5">
                    {[
                      { k: '免认证', icon: <Globe />, desc: '公开服务，直接连接' },
                      { k: '企业共享密钥', icon: <KeyRound />, desc: '全员共用一份凭据' },
                      { k: '每用户独立 API Key', icon: <User />, desc: '成员首次使用时填写' },
                      { k: '个人 OAuth', icon: <ShieldCheck />, desc: '成员通过 OAuth 授权' },
                    ].map((o) => (
                      <Choice key={o.k} on={d.auth === o.k} onClick={() => setD({ ...d, auth: o.k })} icon={o.icon} title={o.k} desc={o.desc} />
                    ))}
                  </div>
                </Field>
              </div>
            )}

            {sections[step].key === 'scope' && (
              <div className="animate-fade-in">
                <p className="mb-4 text-[13px] text-ink-500">上线后哪些人可以使用这个{noun}？可随时在「授权」中调整。</p>
                <ScopePicker scope={d.scope} setScope={(s) => setD({ ...d, scope: s })} />
              </div>
            )}
          </div>
          <footer className="flex items-center gap-2 border-t border-line-soft px-7 py-3.5">
            <span className="text-xs text-ink-400">
              按 <kbd className="font-sans font-medium text-ink-500">Esc</kbd> 关闭
            </span>
            <div className="flex-1" />
            {step > 0 && <Button onClick={() => setStep(step - 1)}>上一步</Button>}
            {!isLast ? (
              <Button
                variant="primary"
                onClick={() => {
                  setTouched(true)
                  if (step === 0 && !done[0]) return
                  setStep(step + 1)
                }}
              >
                下一步
              </Button>
            ) : (
              <Button
                variant="primary"
                icon={<Check className="size-4" />}
                onClick={() => {
                  setTouched(true)
                  const bad = done.findIndex((x) => !x)
                  if (bad >= 0) return setStep(bad)
                  onSubmit(d, state!.mode, state!.asset)
                }}
              >
                {state?.mode === 'edit' ? '保存修改' : state?.mode === 'version' ? '创建新版本' : '保存为草稿'}
              </Button>
            )}
          </footer>
        </div>
      </div>
    </Modal>
  )
}

/* ---------- Authorization drawer ---------- */
export function AuthDrawer({
  targets,
  noun,
  onClose,
  onSave,
}: {
  targets: Asset[] | null
  noun: string
  onClose: () => void
  onSave: (s: Scope) => void
}) {
  const [scope, setScope] = useState<Scope>({ type: 'all' })
  const [members, setMembers] = useState<Set<string>>(new Set())
  const [q, setQ] = useState('')
  useEffect(() => {
    if (targets?.length) {
      setScope(targets[0].scope)
      setMembers(new Set())
      setQ('')
    }
  }, [targets])
  const list = useMemo(() => people.filter((p) => !q || p.name.includes(q) || p.dept.toLowerCase().includes(q.toLowerCase())), [q])
  const summary =
    scope.type === 'all'
      ? '企业全员可用'
      : scope.type === 'none'
        ? '仅管理员可见'
        : `${scope.depts?.length ?? 0} 个部门 · ${members.size} 位成员`
  return (
    <Drawer open={!!targets} onClose={onClose}>
      <header className="flex items-start gap-3 border-b border-line-soft px-6 py-5">
        <div className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <Users className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold">{targets && targets.length > 1 ? '批量授权' : '授权范围'}</h2>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {targets?.slice(0, 4).map((t) => (
              <Tag key={t.id} tone="brand">
                {t.name}
              </Tag>
            ))}
            {targets && targets.length > 4 && <Tag>+{targets.length - 4}</Tag>}
            {targets?.length === 0 && <span className="text-xs text-ink-400">当前没有已上线的{noun}</span>}
          </div>
        </div>
        <IconButton label="关闭" onClick={onClose}>
          <X />
        </IconButton>
      </header>
      <div className="scroll-thin flex-1 space-y-6 overflow-y-auto px-6 py-5">
        <section>
          <h3 className="mb-3 text-[13px] font-semibold text-ink-900">可见范围</h3>
          <ScopePicker scope={scope} setScope={setScope} />
        </section>
        {scope.type === 'dept' && (
          <section className="animate-fade-in">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[13px] font-semibold text-ink-900">
                额外成员 <span className="font-normal text-ink-400">（不在上述部门中）</span>
              </h3>
              {members.size > 0 && (
                <Button size="xs" variant="ghost" onClick={() => setMembers(new Set())}>
                  清空
                </Button>
              )}
            </div>
            <SearchInput value={q} onChange={setQ} placeholder="搜索姓名或部门" />
            <ul className="mt-2 divide-y divide-line-soft">
              {list.map((p) => {
                const on = members.has(p.id)
                const inDept = scope.depts?.includes(p.dept)
                return (
                  <li key={p.id}>
                    <button
                      disabled={inDept}
                      onClick={() => {
                        const n = new Set(members)
                        on ? n.delete(p.id) : n.add(p.id)
                        setMembers(n)
                      }}
                      className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left hover:bg-canvas disabled:opacity-50 disabled:hover:bg-transparent"
                    >
                      <Checkbox checked={on || !!inDept} onChange={() => {}} className="pointer-events-none" />
                      <Avatar name={p.name} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-medium text-ink-900">{p.name}</p>
                        <p className="text-xs text-ink-400">{p.dept}</p>
                      </div>
                      {inDept && <span className="text-[11px] text-ink-400">已含于部门</span>}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )}
      </div>
      <footer className="flex items-center gap-3 border-t border-line-soft bg-canvas/60 px-6 py-3.5">
        <div className="min-w-0 flex-1 text-xs text-ink-500">
          生效范围 <span className="font-medium text-ink-900">{summary}</span>
        </div>
        <Button onClick={onClose}>取消</Button>
        <Button variant="primary" disabled={!targets?.length} onClick={() => onSave({ ...scope, members: members.size || scope.members })}>
          保存授权
        </Button>
      </footer>
    </Drawer>
  )
}

/* ---------- Delete confirmation ---------- */
export function DeleteDialog({ target, noun, onClose, onConfirm }: { target: Asset | null; noun: string; onClose: () => void; onConfirm: () => void }) {
  const [v, setV] = useState('')
  useEffect(() => setV(''), [target])
  const needType = target && target.status !== 'draft'
  const ok = !needType || v === target?.slug
  return (
    <Modal open={!!target} onClose={onClose} width="max-w-md" bare>
      <div className="p-6">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-8 ring-rose-50/50">
          <Trash2 className="size-5" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-ink-900">删除{noun}「{target?.name}」？</h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-ink-500">
          {needType ? (
            <>
              该{noun}当前为<b className="font-medium text-ink-700">{target?.status === 'online' ? '已上线' : target?.status === 'gray' ? '灰度中' : '已下线'}</b>
              状态，删除后已授权成员将立即失去访问，且无法恢复。
            </>
          ) : (
            '草稿删除后可在 5 秒内撤销。'
          )}
        </p>
        {needType && (
          <div className="mt-4 space-y-1.5">
            <p className="text-xs text-ink-500">
              请输入 <Mono className="rounded bg-canvas px-1 py-0.5 text-ink-900">{target?.slug}</Mono> 以确认
            </p>
            <TextInput value={v} onChange={(e) => setV(e.target.value)} className="font-mono text-[13px]" autoFocus />
          </div>
        )}
      </div>
      <footer className="flex justify-end gap-2 bg-canvas/60 px-6 py-3.5">
        <Button onClick={onClose}>取消</Button>
        <Button variant="danger" disabled={!ok} onClick={onConfirm}>
          确认删除
        </Button>
      </footer>
    </Modal>
  )
}

/* ---------- AI create drawer ---------- */
type Msg = { role: 'user' | 'ai'; text: string; steps?: string[]; card?: boolean }

export function AICreateDrawer({ open, kind, onClose }: { open: boolean; kind: Kind; onClose: () => void }) {
  const isSkill = kind === 'skill'
  const [sessions, setSessions] = useState<{ id: number; msgs: Msg[]; busy: boolean }[]>([{ id: 1, msgs: [], busy: false }])
  const [cur, setCur] = useState(1)
  const [input, setInput] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  const s = sessions.find((x) => x.id === cur)!

  useEffect(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), [s.msgs.length, s.busy])

  const suggestions = isSkill
    ? [
        { t: '从文档生成 Skill', d: '上传一份 SOP 或流程文档，AI 提炼为可复用的技能步骤与输出模板。' },
        { t: '优化现有 Skill', d: '选择一个已上线 Skill，分析调用反馈并给出改进后的新版本草稿。' },
        { t: '描述一个场景', d: '例如：把周报原始记录整理成给老板看的一页摘要。' },
      ]
    : [
        { t: '贴入远程 MCP 地址自动探测接入', d: '提供地址与认证方式，先探测工具清单并抓取品牌 Logo 再保存为草稿。' },
        { t: '查看现有连接器并接入新服务', d: '先查看已接入的连接器列表，再规划并接入一个新的远程 MCP 连接器草稿。' },
        { t: '从接口文档生成', d: '拖入 OpenAPI / 接口文档，AI 帮你生成连接配置。' },
      ]

  const send = (text: string) => {
    if (!text.trim() || s.busy) return
    const id = cur
    setSessions((ss) => ss.map((x) => (x.id === id ? { ...x, msgs: [...x.msgs, { role: 'user', text }], busy: true } : x)))
    setInput('')
    setTimeout(() => {
      setSessions((ss) =>
        ss.map((x) =>
          x.id === id
            ? {
                ...x,
                busy: false,
                msgs: [
                  ...x.msgs,
                  {
                    role: 'ai',
                    text: isSkill ? '我已根据你的描述起草了一个 Skill，请确认后保存为草稿：' : '探测完成，以下是连接器草稿，确认后保存：',
                    steps: isSkill ? ['解析需求场景', '生成角色与步骤', '设计输出模板'] : ['解析服务地址', '探测工具清单 · 6 个', '抓取品牌 Logo'],
                    card: true,
                  },
                ],
              }
            : x,
        ),
      )
    }, 1600)
  }

  return (
    <Drawer open={open} onClose={onClose} width="max-w-[720px]">
      <header className="relative overflow-hidden border-b border-line-soft px-6 pt-5 pb-0">
        <div className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-[radial-gradient(circle,rgb(124_58_237/0.14),transparent_70%)]" />
        <div className="relative flex items-start gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#4f46e5,#7c3aed)] text-white shadow-[0_6px_16px_-6px_rgb(99_70_229/0.7)]">
            <Sparkles className="size-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold">{isSkill ? 'AI 创建 Skill' : 'AI 创建企业连接器'}</h2>
              <Tag tone="violet">支持多会话并行</Tag>
            </div>
            <p className="mt-0.5 text-[13px] text-ink-500">
              {isSkill ? '用自然语言描述场景，AI 生成技能草稿' : '自动探测远程 MCP、抓取品牌 Logo 并存为草稿'}，收起抽屉不中断会话。
            </p>
          </div>
          <IconButton label="关闭" onClick={onClose}>
            <X />
          </IconButton>
        </div>
        <div className="relative mt-4 flex items-center gap-1">
          {sessions.map((x) => (
            <button
              key={x.id}
              onClick={() => setCur(x.id)}
              className={cx(
                'relative flex h-9 items-center gap-1.5 px-3 text-[13px] transition',
                x.id === cur ? 'font-medium text-ink-900' : 'text-ink-500 hover:text-ink-900',
              )}
            >
              <span className={cx('size-1.5 rounded-full', x.busy ? 'animate-pulse bg-amber-400' : x.msgs.length ? 'bg-emerald-500' : 'bg-ink-300')} />
              会话 {x.id}
              {x.id === cur && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-600" />}
            </button>
          ))}
          <button
            onClick={() => {
              const id = Math.max(...sessions.map((x) => x.id)) + 1
              setSessions([...sessions, { id, msgs: [], busy: false }])
              setCur(id)
            }}
            className="flex h-7 items-center gap-1 rounded-lg px-2 text-[13px] text-brand-600 hover:bg-brand-50"
          >
            <Plus className="size-3.5" /> 新会话
          </button>
        </div>
      </header>

      <div className="scroll-thin flex-1 overflow-y-auto bg-canvas/40 px-6 py-6">
        {s.msgs.length === 0 ? (
          <div className="animate-fade-in">
            <div className="mb-6 text-center">
              <p className="text-lg font-semibold text-ink-900">
                {isSkill ? '想让 AI 帮企业沉淀什么能力？' : '告诉我你要给企业接入哪个远程 MCP 连接器'}
              </p>
              <p className="mx-auto mt-1.5 max-w-md text-[13px] leading-relaxed text-ink-500">
                {isSkill
                  ? '描述一个重复性的工作场景，AI 会生成角色、步骤与输出格式，你确认后保存为草稿。'
                  : '直接粘贴远程 MCP 端点地址（streamable_http / sse）或接入说明，AI 先探测工具清单，再弹出确认卡由你保存。'}
              </p>
            </div>
            <div className="grid gap-2.5">
              {suggestions.map((g, i) => (
                <button
                  key={g.t}
                  onClick={() => send(g.t)}
                  className="group flex items-start gap-3 rounded-2xl bg-white p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-xs font-semibold text-brand-700">{i + 1}</span>
                  <span className="flex-1">
                    <span className="block text-[13px] font-medium text-ink-900">{g.t}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-ink-500">{g.d}</span>
                  </span>
                  <ArrowUp className="size-4 rotate-45 text-ink-300 transition group-hover:text-brand-600" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {s.msgs.map((m, i) =>
              m.role === 'user' ? (
                <div key={i} className="flex justify-end">
                  <p className="max-w-[80%] animate-rise-in rounded-2xl rounded-br-md bg-brand-600 px-4 py-2.5 text-[13px] text-white">{m.text}</p>
                </div>
              ) : (
                <div key={i} className="flex animate-rise-in gap-3">
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[linear-gradient(135deg,#4f46e5,#7c3aed)] text-white">
                    <Sparkles className="size-3.5" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {m.steps?.map((st) => (
                        <span key={st} className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] text-ink-500 ring-1 ring-line">
                          <CheckCircle2 className="size-3 text-emerald-500" />
                          {st}
                        </span>
                      ))}
                    </div>
                    <p className="text-[13px] text-ink-700">{m.text}</p>
                    {m.card && (
                      <div className="overflow-hidden rounded-2xl bg-white shadow-card">
                        <div className="flex items-center gap-3 p-4">
                          <div className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                            {isSkill ? <FileCode2 className="size-5" /> : <Radar className="size-5" />}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-semibold">{isSkill ? '周报一页摘要' : 'Linear'}</p>
                            <Mono>{isSkill ? 'weekly-brief' : 'linear'} · v1.0.0</Mono>
                          </div>
                          <Tag dot>草稿</Tag>
                        </div>
                        <div className="flex gap-2 border-t border-line-soft bg-canvas/60 px-4 py-2.5">
                          <Button size="sm" variant="primary" icon={<Check className="size-3.5" />}>
                            确认保存
                          </Button>
                          <Button size="sm">继续修改</Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ),
            )}
            {s.busy && (
              <div className="flex items-center gap-2 text-[13px] text-ink-500">
                <Loader2 className="size-4 animate-spin text-brand-600" /> AI 正在{isSkill ? '起草' : '探测'}…
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}
      </div>

      <div className="border-t border-line-soft p-4">
        <div className="rounded-2xl bg-white p-2 ring-1 ring-line transition focus-within:ring-2 focus-within:ring-brand-500">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                send(input)
              }
            }}
            rows={2}
            placeholder={isSkill ? '描述你想要的技能，或粘贴一份流程文档…' : '输入远程 MCP 地址、粘贴截图或拖入接口文档…'}
            className="block w-full resize-none bg-transparent px-2 py-1 text-[13px] leading-relaxed outline-none placeholder:text-ink-300 focus-visible:outline-none"
          />
          <div className="flex items-center justify-between">
            <IconButton label="添加附件">
              <Paperclip />
            </IconButton>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-ink-300">Enter 发送 · Shift+Enter 换行</span>
              <button
                aria-label="发送"
                onClick={() => send(input)}
                disabled={!input.trim() || s.busy}
                className="flex size-8 items-center justify-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-700 disabled:bg-ink-900/10 disabled:text-ink-400"
              >
                <ArrowUp className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </Drawer>
  )
}

