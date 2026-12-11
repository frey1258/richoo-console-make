import { useState } from 'react'
import {
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  FileClock,
  KeyRound,
  Link2,
  Plus,
  RefreshCw,
  Save,
  Settings2,
  ShieldCheck,
  TriangleAlert,
  UserPlus,
  Users as UsersIcon,
  Webhook,
  X,
  Zap,
} from 'lucide-react'
import { members } from '../data'
import { Avatar, Button, Callout, cx, Drawer, Field, IconButton, Modal, Mono, PageHeader, Panel, Segmented, Switch, Tag, TextInput, useToast } from '../components/ui'
import { FeishuMark } from './Users'

const steps = ['保存草稿', '测试授权并确认', '关联与导入', '开启 SSO']

export default function AccountAuth() {
  const toast = useToast()
  const [cfg, setCfg] = useState(false)
  const [preview, setPreview] = useState(false)
  const [events, setEvents] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [sso, setSso] = useState({ console: true, work: true, webhook: false, auto: false })

  const health = [
    { label: 'Console 登录', on: sso.console },
    { label: 'Work 登录', on: sso.work },
    { label: 'Webhook 组织通知', on: sso.webhook },
    { label: '自动同步', on: sso.auto },
  ]

  return (
    <>
      <PageHeader
        title="账号授权"
        description="接入企业身份源，统一同步组织架构并启用单点登录。"
        actions={<Button variant="primary" icon={<Settings2 className="size-4" />} onClick={() => setCfg(true)}>配置飞书</Button>}
      />

      <Panel className="overflow-hidden">
        <div className="relative flex items-start gap-5 p-6">
          <div className="pointer-events-none absolute -top-20 -left-10 size-64 rounded-full bg-[radial-gradient(circle,rgb(51_112_255/0.10),transparent_70%)]" />
          <FeishuMark className="relative size-14 rounded-2xl!" />
          <div className="relative min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold">飞书</h2>
              <Tag tone="green" dot>已连接</Tag>
              <Tag tone="brand">主身份源</Tag>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-6 text-xs">
              <div>
                <p className="text-ink-400">App ID</p>
                <Mono className="mt-0.5 block text-ink-700">cli_aa7c0ac3bc795bf0</Mono>
              </div>
              <div>
                <p className="text-ink-400">已绑定组织</p>
                <Mono className="mt-0.5 block text-ink-700">1045f802f102175d</Mono>
              </div>
              <div>
                <p className="text-ink-400">最近同步</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-ink-700">
                  <CheckCircle2 className="size-3.5 text-emerald-500" />
                  succeeded · 2026/12/3 19:55
                </p>
              </div>
            </div>
          </div>
          <div className="relative flex gap-2">
            <Button
              icon={<RefreshCw className={cx('size-4', syncing && 'animate-spin')} />}
              disabled={syncing}
              onClick={() => {
                setSyncing(true)
                setTimeout(() => {
                  setSyncing(false)
                  toast({ tone: 'success', title: '组织同步完成', desc: '14 位成员 · 5 个部门 · 无变更' })
                }, 1500)
              }}
            >
              {syncing ? '同步中…' : '立即同步'}
            </Button>
            <Button icon={<Settings2 className="size-4" />} onClick={() => setCfg(true)}>配置</Button>
          </div>
        </div>

        <div className="grid grid-cols-[1.3fr_1fr] border-t border-line-soft">
          <div className="border-r border-line-soft p-6">
            <p className="mb-4 text-xs font-medium text-ink-400">接入进度</p>
            <ol className="flex items-center">
              {steps.map((s, i) => (
                <li key={s} className="flex flex-1 items-center last:flex-none">
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="flex size-7 items-center justify-center rounded-full bg-emerald-500 text-white"><Check className="size-3.5" strokeWidth={3} /></span>
                    <span className="text-xs whitespace-nowrap text-ink-700">{s}</span>
                  </div>
                  {i < steps.length - 1 && <span className="mx-2 mb-5 h-0.5 flex-1 rounded bg-emerald-200" />}
                </li>
              ))}
            </ol>
          </div>
          <div className="p-6">
            <p className="mb-3 text-xs font-medium text-ink-400">登录与通知</p>
            <div className="grid grid-cols-2 gap-2">
              {health.map((h) => (
                <div key={h.label} className="flex items-center gap-2 rounded-lg bg-canvas px-3 py-2 text-[13px]">
                  <span className={cx('size-1.5 rounded-full', h.on ? 'bg-emerald-500' : 'bg-ink-300')} />
                  <span className="flex-1 text-ink-700">{h.label}</span>
                  <span className={cx('text-xs', h.on ? 'text-emerald-700' : 'text-ink-400')}>{h.on ? '已开启' : '未配置'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-line-soft bg-canvas/50 px-6 py-3">
          <Button size="sm" variant="ghost" icon={<UsersIcon className="size-3.5" />} onClick={() => setPreview(true)}>预览账号</Button>
          <Button size="sm" variant="ghost" icon={<FileClock className="size-3.5" />} onClick={() => setEvents(true)}>事件记录</Button>
          <div className="flex-1" />
          {!sso.webhook && (
            <button onClick={() => setCfg(true)} className="flex items-center gap-1.5 text-xs text-amber-700 hover:underline">
              <TriangleAlert className="size-3.5" />
              建议配置 Webhook 以实时同步组织变更
            </button>
          )}
        </div>
      </Panel>

      <p className="mt-8 mb-3 text-xs font-medium text-ink-400">更多身份源</p>
      <div className="grid grid-cols-3 gap-4">
        {[
          { n: '企业微信', c: 'bg-[#07c160]' },
          { n: '钉钉', c: 'bg-[#1677ff]' },
          { n: 'SAML / OIDC', c: 'bg-ink-700' },
        ].map((p) => (
          <div key={p.n} className="flex items-center gap-3 rounded-card border border-dashed border-ink-300/60 p-4">
            <span className={cx('flex size-10 items-center justify-center rounded-xl text-sm font-bold text-white opacity-70', p.c)}>{p.n.slice(0, 1)}</span>
            <div className="flex-1">
              <p className="text-sm font-medium text-ink-700">{p.n}</p>
              <p className="text-xs text-ink-400">即将支持</p>
            </div>
            <Button size="sm" variant="ghost" icon={<Plus className="size-3.5" />} disabled>接入</Button>
          </div>
        ))}
      </div>

      <ConfigModal open={cfg} onClose={() => setCfg(false)} sso={sso} setSso={setSso} />
      <PreviewDrawer open={preview} onClose={() => setPreview(false)} />
      <EventsDrawer open={events} onClose={() => setEvents(false)} />
    </>
  )
}

function ConfigModal({ open, onClose, sso, setSso }: { open: boolean; onClose: () => void; sso: { console: boolean; work: boolean; webhook: boolean; auto: boolean }; setSso: (s: typeof sso) => void }) {
  const toast = useToast()
  const [step, setStep] = useState(0)
  const [appId, setAppId] = useState('cli_aa7c0ac3bc795bf0')
  const [secret, setSecret] = useState('')
  const [show, setShow] = useState(false)
  const [test, setTest] = useState<'idle' | 'loading' | 'ok'>('ok')
  const [importing, setImporting] = useState(false)
  const callback = 'https://test-platform-enterprise.richoo.ai/api/v1/auth/feishu/callback'

  return (
    <Modal open={open} onClose={onClose} width="max-w-[880px]" bare>
      <div className="flex min-h-[580px] flex-1 overflow-hidden">
        <nav className="flex w-60 shrink-0 flex-col border-r border-line-soft bg-canvas/70 p-4">
          <div className="flex items-center gap-2.5 px-2">
            <FeishuMark className="size-8" />
            <div>
              <p className="text-sm font-semibold">配置账号来源</p>
              <p className="text-xs text-ink-400">飞书 · 企业自建应用</p>
            </div>
          </div>
          <ol className="relative mt-6 space-y-1">
            {steps.map((s, i) => (
              <li key={s}>
                <button onClick={() => setStep(i)} className={cx('flex h-11 w-full items-center gap-2.5 rounded-xl px-2.5 text-[13px] transition', step === i ? 'bg-white font-medium shadow-card' : 'text-ink-500 hover:bg-white/60')}>
                  <span className={cx('flex size-5 items-center justify-center rounded-full text-[11px] font-semibold', step === i ? 'bg-brand-600 text-white' : 'bg-emerald-500 text-white')}>
                    {step === i ? i + 1 : <Check className="size-3" strokeWidth={3} />}
                  </span>
                  {s}
                </button>
              </li>
            ))}
          </ol>
          <Callout className="mt-auto text-xs!">测试授权仅验证飞书组织，不创建成员、不登录 Console。</Callout>
        </nav>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between px-7 pt-5">
            <div>
              <p className="text-xs text-ink-400">第 {step + 1} 步 / 共 4 步</p>
              <h3 className="mt-0.5 text-lg font-semibold">{steps[step]}</h3>
            </div>
            <IconButton label="关闭" onClick={onClose}><X /></IconButton>
          </header>
          <div key={step} className="scroll-thin flex-1 animate-fade-in space-y-5 overflow-y-auto px-7 py-5">
            {step === 0 && (
              <>
                <Field label="App ID" required>
                  <TextInput value={appId} onChange={(e) => setAppId(e.target.value)} className="font-mono text-[13px]" />
                </Field>
                <Field label="App Secret" hint="已保存凭据不会回显；留空表示保留。">
                  <div className="relative">
                    <TextInput type={show ? 'text' : 'password'} value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="••••••••••••（已保存）" className="pr-10 font-mono text-[13px]" />
                    <button aria-label={show ? '隐藏' : '显示'} onClick={() => setShow(!show)} className="absolute top-1/2 right-2.5 -translate-y-1/2 text-ink-400 hover:text-ink-900">
                      {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </Field>
                <Field label="固定 OAuth 回调地址" hint="请将该地址填入飞书开放平台 → 安全设置 → 重定向 URL。">
                  <div className="flex items-center gap-2 rounded-ctl bg-canvas p-1 pl-3 ring-1 ring-line">
                    <Mono className="min-w-0 flex-1 truncate text-ink-700">{callback}</Mono>
                    <Button size="sm" icon={<Copy className="size-3.5" />} onClick={() => { navigator.clipboard?.writeText(callback); toast({ tone: 'success', title: '回调地址已复制' }) }}>复制</Button>
                  </div>
                </Field>
              </>
            )}
            {step === 1 && (
              <>
                <p className="text-[13px] text-ink-500">使用当前企业的自建应用发起一次测试授权，确认绑定的飞书组织。</p>
                <div className={cx('rounded-2xl p-5 ring-1 transition', test === 'ok' ? 'bg-emerald-50/50 ring-emerald-100' : 'ring-line')}>
                  {test === 'ok' ? (
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="size-8 text-emerald-500" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold">已绑定飞书企业</p>
                        <Mono className="text-ink-700">1045f802f102175d</Mono>
                      </div>
                      <Tag tone="green" dot>SSO 已启用</Tag>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <KeyRound className="size-8 text-ink-300" />
                      <p className="flex-1 text-sm text-ink-500">尚未测试</p>
                    </div>
                  )}
                </div>
                <Button loading={test === 'loading'} icon={<Zap className="size-4" />} onClick={() => { setTest('loading'); setTimeout(() => setTest('ok'), 1200) }}>
                  {test === 'ok' ? '重新测试授权' : '测试飞书授权'}
                </Button>
              </>
            )}
            {step === 2 && (
              <>
                <Callout>请在飞书应用中开通「应用身份通讯录读取」权限并发布。权限不足或分页不完整会报错，只有完整落库才标记导入成功。</Callout>
                <div className="grid grid-cols-3 gap-3">
                  {[['成员', 14], ['部门', 5], ['新增', 0]].map(([k, v]) => (
                    <div key={k} className="rounded-xl bg-canvas p-4">
                      <p className="text-xs text-ink-400">{k}</p>
                      <p className="mt-1 text-xl font-semibold tabular-nums">{v}</p>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-3 rounded-xl p-4 ring-1 ring-line">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><CheckCircle2 className="size-4" /></span>
                  <div className="flex-1">
                    <p className="text-[13px] font-medium">导入状态 · succeeded</p>
                    <p className="text-xs text-ink-400">最近完整成功：2026/12/3 19:55:20</p>
                  </div>
                  <Button size="sm" variant="ghost" icon={<RefreshCw className="size-3.5" />}>刷新状态</Button>
                </div>
                <div className="flex gap-2">
                  <Button icon={<UsersIcon className="size-4" />}>获取账号预览</Button>
                  <Button variant="primary" loading={importing} icon={<RefreshCw className="size-4" />} onClick={() => { setImporting(true); setTimeout(() => { setImporting(false); toast({ tone: 'success', title: '组织同步完成' }) }, 1400) }}>
                    立即同步组织
                  </Button>
                </div>
              </>
            )}
            {step === 3 && (
              <div className="space-y-2.5">
                {[
                  { k: 'console' as const, icon: <ShieldCheck />, t: 'Console 飞书登录', d: '管理员可通过飞书扫码登录 Console' },
                  { k: 'work' as const, icon: <UserPlus />, t: 'Work 飞书登录', d: '员工可通过飞书一键登录 Desktop Work' },
                  { k: 'webhook' as const, icon: <Webhook />, t: 'Webhook 组织通知', d: '飞书组织变更时实时推送，SSO 不依赖此项' },
                  { k: 'auto' as const, icon: <RefreshCw />, t: '每日自动同步', d: '每天 02:00 全量同步组织与成员' },
                ].map((o) => (
                  <label key={o.k} className="flex cursor-pointer items-center gap-3 rounded-xl p-4 ring-1 ring-line transition hover:ring-ink-300">
                    <span className={cx('flex size-9 items-center justify-center rounded-lg [&_svg]:size-4', sso[o.k] ? 'bg-brand-50 text-brand-600' : 'bg-canvas text-ink-400')}>{o.icon}</span>
                    <span className="flex-1">
                      <span className="block text-[13px] font-medium">{o.t}</span>
                      <span className="text-xs text-ink-400">{o.d}</span>
                    </span>
                    <Switch checked={sso[o.k]} onChange={(v) => setSso({ ...sso, [o.k]: v })} />
                  </label>
                ))}
              </div>
            )}
          </div>
          <footer className="flex items-center gap-2 border-t border-line-soft px-7 py-3.5">
            {step === 0 && <Button icon={<Save className="size-4" />} onClick={() => toast({ tone: 'success', title: '草稿已保存' })}>保存草稿</Button>}
            <div className="flex-1" />
            {step > 0 && <Button onClick={() => setStep(step - 1)}>上一步</Button>}
            {step < 3 ? (
              <Button variant="primary" onClick={() => setStep(step + 1)}>下一步</Button>
            ) : (
              <Button variant="primary" icon={<Check className="size-4" />} onClick={() => { onClose(); toast({ tone: 'success', title: '飞书配置已保存' }) }}>完成</Button>
            )}
          </footer>
        </div>
      </div>
    </Modal>
  )
}

function PreviewDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [f, setF] = useState<'all' | 'linked' | 'new'>('all')
  const rows = members.map((m, i) => ({ ...m, match: i === 11 ? 'new' : 'linked' }))
  const shown = rows.filter((r) => f === 'all' || r.match === f)
  return (
    <Drawer open={open} onClose={onClose}>
      <header className="flex items-start gap-3 border-b border-line-soft px-6 py-5">
        <FeishuMark className="size-10 rounded-xl!" />
        <div className="flex-1">
          <h2 className="text-base font-semibold">账号预览</h2>
          <p className="text-xs text-ink-500">飞书通讯录中的账号与 Richoo 成员的匹配情况，不会产生写入。</p>
        </div>
        <IconButton label="关闭" onClick={onClose}><X /></IconButton>
      </header>
      <div className="px-6 pt-4">
        <Segmented
          value={f}
          onChange={setF}
          options={[
            { value: 'all', label: '全部', count: rows.length },
            { value: 'linked', label: '已关联', count: rows.filter((r) => r.match === 'linked').length },
            { value: 'new', label: '将新增', count: rows.filter((r) => r.match === 'new').length },
          ]}
        />
      </div>
      <ul className="scroll-thin flex-1 divide-y divide-line-soft overflow-y-auto px-6 py-2">
        {shown.map((r) => (
          <li key={r.id} className="flex items-center gap-3 py-2.5">
            <Avatar name={r.name} />
            <div className="flex-1">
              <p className="text-[13px] font-medium">{r.name}</p>
              <p className="text-xs text-ink-400">{r.dept}</p>
            </div>
            {r.match === 'linked' ? (
              <span className="flex items-center gap-1 text-xs text-ink-500"><Link2 className="size-3.5 text-emerald-500" />已关联</span>
            ) : (
              <Tag tone="brand">将新增</Tag>
            )}
          </li>
        ))}
      </ul>
    </Drawer>
  )
}

function EventsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ev = [
    { t: '2026/12/3 19:55', title: '组织全量同步成功', d: '14 位成员 · 5 个部门', tone: 'bg-emerald-500' },
    { t: '2026/12/3 19:54', title: '开始组织同步', d: '由 董陶雷 手动触发', tone: 'bg-brand-500' },
    { t: '2026/12/3 19:40', title: '开启 Work 飞书登录', d: '董陶雷', tone: 'bg-brand-500' },
    { t: '2026/12/3 19:38', title: '测试授权成功', d: '绑定组织 1045f802f102175d', tone: 'bg-emerald-500' },
    { t: '2026/12/3 19:30', title: '同步失败：通讯录权限不足', d: '请在飞书应用中开通通讯录读取权限', tone: 'bg-rose-500' },
    { t: '2026/12/3 19:21', title: '保存应用草稿', d: 'App ID cli_aa7c…5bf0', tone: 'bg-ink-300' },
  ]
  return (
    <Drawer open={open} onClose={onClose} width="max-w-[480px]">
      <header className="flex items-center justify-between border-b border-line-soft px-6 py-5">
        <div>
          <h2 className="text-base font-semibold">事件记录</h2>
          <p className="text-xs text-ink-500">飞书账号来源的配置与同步历史</p>
        </div>
        <IconButton label="关闭" onClick={onClose}><X /></IconButton>
      </header>
      <ol className="scroll-thin relative flex-1 space-y-5 overflow-y-auto px-6 py-6">
        <span className="absolute top-8 bottom-8 left-[29px] w-px bg-line" />
        {ev.map((e, i) => (
          <li key={i} className="relative flex gap-4">
            <span className={cx('relative mt-1.5 size-2.5 shrink-0 rounded-full ring-4 ring-white', e.tone)} />
            <div className="flex-1">
              <p className="text-[13px] font-medium">{e.title}</p>
              <p className="text-xs text-ink-500">{e.d}</p>
            </div>
            <span className="text-[11px] text-ink-400 tabular-nums">{e.t.slice(10)}</span>
          </li>
        ))}
      </ol>
    </Drawer>
  )
}
