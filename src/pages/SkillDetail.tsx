import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Activity,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Download,
  FileArchive,
  FileCode2,
  FileText,
  Folder,
  ImagePlus,
  Link2,
  Loader2,
  MoreHorizontal,
  Pencil,
  RefreshCw,
  Sparkles,
  Trash2,
  TriangleAlert,
  UploadCloud,
  Users,
  Wand2,
  Wrench,
  X,
} from 'lucide-react'
import { statusMeta, type Asset, type Status } from '../data'
import { Avatar, Button, cx, Drawer, Field, IconButton, Menu, Modal, Mono, Segmented, Tag, TextArea, TextInput } from '../components/ui'
import { AssetIcon, ScopeText, StatusTag, moreItems, primaryAction, type Actions, type Kind } from './AssetPage'

/* ---------------- Shared ---------------- */
export const skillCategories = ['通用', '研发', '测试', '产品', '办公', '营销']

export const presetIcons: Record<string, { icon: ReactNode; cls: string }> = {
  doc: { icon: <FileText />, cls: 'from-brand-50 to-violet-50 text-brand-600 ring-brand-100' },
  spark: { icon: <Sparkles />, cls: 'from-violet-50 to-fuchsia-50 text-violet-600 ring-violet-100' },
  bot: { icon: <Bot />, cls: 'from-sky-50 to-cyan-50 text-sky-600 ring-sky-100' },
  list: { icon: <ClipboardList />, cls: 'from-emerald-50 to-teal-50 text-emerald-600 ring-emerald-100' },
  wand: { icon: <Wand2 />, cls: 'from-amber-50 to-orange-50 text-amber-600 ring-amber-100' },
  book: { icon: <BookOpen />, cls: 'from-rose-50 to-pink-50 text-rose-600 ring-rose-100' },
}

function SectionTitle({ n, title, extra }: { n: number; title: string; extra?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center gap-2.5">
      <span className="flex size-5 items-center justify-center rounded-full bg-ink-900 text-[11px] font-semibold text-white">{n}</span>
      <h3 className="text-[13px] font-semibold text-ink-900">{title}</h3>
      <div className="ml-auto">{extra}</div>
    </div>
  )
}

const fmtSize = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)
const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/\.(md|zip)$/i, '')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')

/* ---------------- Upload skill modal ---------------- */
export type UploadData = { name: string; slug: string; description: string; category: string; iconUrl?: string; iconKey?: string }
type Parsed = { file: File; kind: 'md' | 'zip'; state: 'parsing' | 'ok' | 'error'; error?: string; filled: string[]; files?: string[] }

export function UploadSkillModal({ open, onClose, onSubmit }: { open: boolean; onClose: () => void; onSubmit: (d: UploadData) => void }) {
  const [parsed, setParsed] = useState<Parsed | null>(null)
  const [drag, setDrag] = useState(false)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [desc, setDesc] = useState('')
  const [category, setCategory] = useState('通用')
  const [iconMode, setIconMode] = useState<'preset' | 'upload' | 'link'>('preset')
  const [iconKey, setIconKey] = useState('doc')
  const [iconFile, setIconFile] = useState<{ url: string; name: string } | null>(null)
  const [iconLink, setIconLink] = useState('')
  const [iconErr, setIconErr] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const iconRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setParsed(null)
    setName('')
    setSlug('')
    setDesc('')
    setCategory('通用')
    setIconMode('preset')
    setIconKey('doc')
    setIconFile(null)
    setIconLink('')
    setIconErr('')
  }, [open])

  const accept = (file: File | undefined) => {
    if (!file) return
    const isMd = /\.md$/i.test(file.name)
    const isZip = /\.zip$/i.test(file.name)
    if (!isMd && !isZip) return setParsed({ file, kind: 'md', state: 'error', error: '仅支持 SKILL.md 或 ZIP 技能包', filled: [] })
    if (isMd && file.size > 400 * 1024) return setParsed({ file, kind: 'md', state: 'error', error: 'SKILL.md 不能超过 400 KB', filled: [] })
    if (isZip && file.size > 50 * 1024 * 1024) return setParsed({ file, kind: 'zip', state: 'error', error: 'ZIP 不能超过 50 MB', filled: [] })
    const kind = isMd ? 'md' : 'zip'
    setParsed({ file, kind, state: 'parsing', filled: [] })
    const finish = (meta: { name?: string; description?: string }) => {
      const filled: string[] = []
      if (meta.name) {
        setName((v) => v || meta.name!)
        filled.push('name')
      }
      if (meta.description) {
        setDesc((v) => v || meta.description!.slice(0, 200))
        filled.push('description')
      }
      setSlug((v) => v || slugify(meta.name ?? '') || slugify(file.name) || `skill-${Date.now().toString(36).slice(-4)}`)
      setParsed({ file, kind, state: 'ok', filled, files: kind === 'zip' ? ['SKILL.md', 'references/guide.md', 'scripts/run.py'] : ['SKILL.md'] })
    }
    if (isMd) {
      file.text().then((text) => {
        const fm = text.match(/^---\s*\n([\s\S]*?)\n---/)?.[1] ?? ''
        const get = (k: string) => fm.match(new RegExp(`^${k}:\\s*["']?(.+?)["']?\\s*$`, 'm'))?.[1]
        setTimeout(() => finish({ name: get('name') ?? text.match(/^#\s+(.+)$/m)?.[1], description: get('description') }), 500)
      })
    } else {
      setTimeout(() => finish({ name: file.name.replace(/\.zip$/i, '') }), 900)
    }
  }

  const iconUrl = iconMode === 'link' && /^https?:\/\//.test(iconLink) ? iconLink : iconMode === 'upload' ? iconFile?.url : undefined
  const slugErr = slug && !/^[a-z][a-z0-9_-]{1,79}$/.test(slug) ? '以小写字母开头，仅含 a-z 0-9 _ -' : ''
  const ready = parsed?.state === 'ok' && !!name.trim() && !!slug && !slugErr
  const checks = [
    { ok: parsed?.state === 'ok', label: '上传技能文件', req: true },
    { ok: !!name.trim(), label: '填写显示名称', req: true },
    { ok: desc.trim().length >= 10, label: '描述不少于 10 字', req: false },
    { ok: iconMode !== 'preset' ? !!iconUrl : true, label: '设置图标', req: false },
  ]

  return (
    <Modal open={open} onClose={onClose} width="max-w-[940px]" bare>
      <header className="flex items-start gap-3 border-b border-line-soft px-6 py-4">
        <span className="flex size-9 items-center justify-center rounded-ctl bg-brand-50 text-brand-600">
          <UploadCloud className="size-[18px]" />
        </span>
        <div className="flex-1">
          <h2 className="text-base font-semibold">上传技能</h2>
          <p className="text-[13px] text-ink-500">上传 SKILL.md 或 ZIP 技能包，自动识别名称和描述，保存后进入草稿。</p>
        </div>
        <IconButton label="关闭" onClick={onClose}>
          <X />
        </IconButton>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[1fr_300px] overflow-hidden">
        <div className="scroll-thin space-y-7 overflow-y-auto px-6 py-5">
          <section>
            <SectionTitle n={1} title="技能文件" extra={<span className="text-xs text-rose-500">必填</span>} />
            <input ref={fileRef} type="file" accept=".md,.zip" hidden onChange={(e) => { accept(e.target.files?.[0]); e.target.value = '' }} />
            {!parsed || parsed.state === 'error' ? (
              <>
                <button
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
                  onDragLeave={() => setDrag(false)}
                  onDrop={(e) => { e.preventDefault(); setDrag(false); accept(e.dataTransfer.files[0]) }}
                  className={cx(
                    'group flex w-full items-center gap-4 rounded-2xl border-2 border-dashed px-5 py-6 text-left transition',
                    drag ? 'border-brand-500 bg-brand-25' : parsed?.state === 'error' ? 'border-rose-200 bg-rose-50/40' : 'border-line hover:border-brand-300 hover:bg-brand-25/50',
                  )}
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-brand-600 shadow-card transition group-hover:scale-105">
                    <UploadCloud className="size-5" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-medium text-ink-900">拖拽文件到这里，或<span className="text-brand-600">点击选择</span></span>
                    <span className="mt-1.5 flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[11px] text-ink-500 ring-1 ring-line"><FileCode2 className="size-3" />SKILL.md · ≤ 400 KB</span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[11px] text-ink-500 ring-1 ring-line"><FileArchive className="size-3" />ZIP 技能包 · ≤ 50 MB</span>
                    </span>
                  </span>
                </button>
                {parsed?.state === 'error' && (
                  <p className="mt-2 flex items-center gap-1 text-xs text-rose-600"><TriangleAlert className="size-3" />{parsed.file.name}：{parsed.error}</p>
                )}
              </>
            ) : (
              <div className="overflow-hidden rounded-2xl ring-1 ring-line">
                <div className="flex items-center gap-3 p-3.5">
                  <span className={cx('flex size-10 items-center justify-center rounded-xl', parsed.kind === 'zip' ? 'bg-amber-50 text-amber-600' : 'bg-brand-50 text-brand-600')}>
                    {parsed.kind === 'zip' ? <FileArchive className="size-5" /> : <FileCode2 className="size-5" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium">{parsed.file.name}</p>
                    <p className="text-xs text-ink-400">{fmtSize(parsed.file.size)} · {parsed.kind === 'zip' ? 'ZIP 技能包' : 'Markdown'}</p>
                  </div>
                  {parsed.state === 'parsing' ? (
                    <span className="flex items-center gap-1.5 text-xs text-ink-500"><Loader2 className="size-3.5 animate-spin text-brand-600" />解析中…</span>
                  ) : (
                    <>
                      <Button size="xs" variant="ghost" icon={<RefreshCw className="size-3" />} onClick={() => fileRef.current?.click()}>替换</Button>
                      <IconButton label="移除文件" onClick={() => setParsed(null)}><X /></IconButton>
                    </>
                  )}
                </div>
                {parsed.state === 'ok' && (
                  <div className="flex animate-fade-in items-center gap-2 border-t border-line-soft bg-emerald-50/50 px-3.5 py-2 text-xs text-emerald-800">
                    <CheckCircle2 className="size-3.5 text-emerald-500" />
                    {parsed.filled.length ? `已从文件自动填写${parsed.filled.map((f) => (f === 'name' ? '名称' : '描述')).join('、')}` : '解析完成，未识别到 frontmatter，请手动填写'}
                    {parsed.files && parsed.files.length > 1 && <span className="ml-auto text-emerald-700/70">包含 {parsed.files.length} 个文件</span>}
                  </div>
                )}
              </div>
            )}
          </section>

          <section>
            <SectionTitle n={2} title="基本信息" />
            <div className="space-y-4">
              <div className="grid grid-cols-[1fr_200px] gap-3">
                <Field label="显示名称" required extra={parsed?.filled.includes('name') && <Tag tone="green">自动填写</Tag>}>
                  <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="例如：会议纪要整理" />
                </Field>
                <Field label="标识" error={slugErr}>
                  <TextInput value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="自动生成" className="font-mono text-[13px]" invalid={!!slugErr} />
                </Field>
              </div>
              <Field label="描述" extra={<span className="text-xs text-ink-300 tabular-nums">{desc.length}/200</span>}>
                <TextArea value={desc} maxLength={200} onChange={(e) => setDesc(e.target.value)} placeholder="它能帮用户做什么？在什么场景下使用？" className="min-h-20" />
              </Field>
              <Field label="分类">
                <div role="radiogroup" className="flex flex-wrap gap-1.5">
                  {skillCategories.map((c) => (
                    <button
                      key={c}
                      role="radio"
                      aria-checked={category === c}
                      onClick={() => setCategory(c)}
                      className={cx('inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-[13px] transition', category === c ? 'bg-ink-900 text-white' : 'bg-white text-ink-700 ring-1 ring-line hover:ring-ink-300')}
                    >
                      {category === c && <Check className="size-3.5" />}
                      {c}
                    </button>
                  ))}
                </div>
              </Field>
            </div>
          </section>

          <section>
            <SectionTitle n={3} title="图标" extra={<span className="text-xs text-ink-400">可选</span>} />
            <div className="flex items-start gap-4">
              <SkillGlyph iconKey={iconKey} iconUrl={iconUrl} size="lg" />
              <div className="min-w-0 flex-1 space-y-3">
                <Segmented
                  size="sm"
                  value={iconMode}
                  onChange={setIconMode}
                  options={[
                    { value: 'preset', label: '默认图标' },
                    { value: 'upload', label: '上传图片', icon: <ImagePlus /> },
                    { value: 'link', label: '图片链接', icon: <Link2 /> },
                  ]}
                />
                {iconMode === 'preset' && (
                  <div className="flex gap-1.5">
                    {Object.entries(presetIcons).map(([k, v]) => (
                      <button
                        key={k}
                        aria-label={`图标 ${k}`}
                        onClick={() => setIconKey(k)}
                        className={cx('flex size-9 items-center justify-center rounded-lg bg-gradient-to-br ring-1 transition [&_svg]:size-4', v.cls, iconKey === k ? 'ring-2 ring-brand-500! ring-offset-2' : 'hover:scale-105')}
                      >
                        {v.icon}
                      </button>
                    ))}
                  </div>
                )}
                {iconMode === 'upload' && (
                  <div>
                    <input
                      ref={iconRef}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (!f) return
                        if (f.size > 512 * 1024) return setIconErr('图标不能超过 512 KiB')
                        setIconErr('')
                        setIconFile({ url: URL.createObjectURL(f), name: f.name })
                      }}
                    />
                    <div className="flex items-center gap-2">
                      <Button size="sm" icon={<ImagePlus className="size-3.5" />} onClick={() => iconRef.current?.click()}>
                        {iconFile ? '重新选择' : '选择图片'}
                      </Button>
                      <span className="truncate text-xs text-ink-400">{iconFile?.name ?? 'PNG / SVG / JPG，最大 512 KiB'}</span>
                    </div>
                    {iconErr && <p className="mt-1.5 text-xs text-rose-600">{iconErr}</p>}
                  </div>
                )}
                {iconMode === 'link' && (
                  <div className="space-y-1.5">
                    <TextInput value={iconLink} onChange={(e) => setIconLink(e.target.value)} placeholder="https://…" className="font-mono text-[13px]" />
                    <p className="text-xs text-ink-400">填写链接后将优先使用链接图标。</p>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        <aside className="scroll-thin overflow-y-auto border-l border-line-soft bg-canvas/70 p-5">
          <p className="mb-2.5 text-xs font-medium text-ink-400">卡片预览</p>
          <div className="rounded-card bg-white p-4 shadow-card">
            <div className="flex items-start gap-3">
              <SkillGlyph iconKey={iconKey} iconUrl={iconUrl} />
              <div className="min-w-0 flex-1">
                <p className={cx('truncate text-sm font-semibold', !name && 'text-ink-300')}>{name || '技能名称'}</p>
                <Mono className="block truncate">{slug || 'skill-id'} · v1.0.0</Mono>
              </div>
              <Tag dot>草稿</Tag>
            </div>
            <p className={cx('mt-3 line-clamp-3 text-xs leading-relaxed', desc ? 'text-ink-500' : 'text-ink-300')}>{desc || '技能描述会显示在这里，帮助成员快速了解用途。'}</p>
            <div className="mt-3 flex items-center gap-2">
              <Tag>{category}</Tag>
              <span className="text-[11px] text-ink-400">董陶雷 · 刚刚</span>
            </div>
          </div>

          <p className="mt-6 mb-2.5 text-xs font-medium text-ink-400">保存前检查</p>
          <ul className="space-y-2">
            {checks.map((c) => (
              <li key={c.label} className="flex items-center gap-2 text-[13px]">
                <span className={cx('flex size-4 items-center justify-center rounded-full', c.ok ? 'bg-emerald-500 text-white' : 'ring-1 ring-ink-300 ring-inset')}>
                  {c.ok && <Check className="size-2.5" strokeWidth={3} />}
                </span>
                <span className={c.ok ? 'text-ink-700' : 'text-ink-400'}>{c.label}</span>
                {!c.req && <span className="text-[11px] text-ink-300">建议</span>}
              </li>
            ))}
          </ul>

          {parsed?.files && (
            <>
              <p className="mt-6 mb-2.5 text-xs font-medium text-ink-400">包内文件</p>
              <ul className="space-y-1 rounded-xl bg-white p-2 ring-1 ring-line">
                {parsed.files.map((f) => (
                  <li key={f} className="flex items-center gap-2 px-1.5 py-1 font-mono text-[11px] text-ink-700">
                    {f.includes('/') ? <Folder className="size-3.5 text-amber-500" /> : <FileCode2 className="size-3.5 text-brand-500" />}
                    {f}
                  </li>
                ))}
              </ul>
            </>
          )}
        </aside>
      </div>

      <footer className="flex items-center gap-2 border-t border-line-soft px-6 py-3.5">
        <span className="flex-1 text-xs text-ink-400">保存后为草稿，发起灰度后由资产管理员验收</span>
        <Button onClick={onClose}>取消</Button>
        <Button
          variant="primary"
          disabled={!ready}
          icon={<Check className="size-4" />}
          onClick={() => onSubmit({ name: name.trim(), slug, description: desc.trim(), category, iconUrl, iconKey: iconUrl ? undefined : iconKey })}
        >
          保存为草稿
        </Button>
      </footer>
    </Modal>
  )
}

export function SkillGlyph({ iconKey = 'doc', iconUrl, size = 'md' }: { iconKey?: string; iconUrl?: string; size?: 'md' | 'lg' }) {
  const s = size === 'lg' ? 'size-14 rounded-2xl [&_svg]:size-6' : 'size-10 rounded-xl [&_svg]:size-[18px]'
  if (iconUrl) return <img src={iconUrl} alt="" className={cx('shrink-0 bg-white object-cover ring-1 ring-line', s)} />
  const p = presetIcons[iconKey] ?? presetIcons.doc
  return <div className={cx('flex shrink-0 items-center justify-center bg-gradient-to-br ring-1', p.cls, s)}>{p.icon}</div>
}

/* ---------------- Detail drawer ---------------- */
const lifecycle: { s: Status; label: string; hint: string }[] = [
  { s: 'draft', label: '草稿', hint: '可编辑' },
  { s: 'gray', label: '灰度验收', hint: '管理员试用' },
  { s: 'online', label: '已上线', hint: '授权范围可用' },
  { s: 'offline', label: '已下线', hint: '停止服务' },
]

function seeded(id: string, n: number, max: number) {
  let h = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483648, 7)
  return Array.from({ length: n }, () => {
    h = (h * 1103515245 + 12345) % 2147483648
    return Math.round((h / 2147483648) * max)
  })
}

export function AssetDetailDrawer({ asset, kind, act, onClose }: { asset: Asset | null; kind: Kind; act: Actions; onClose: () => void }) {
  const [tab, setTab] = useState<'overview' | 'content' | 'versions' | 'auth'>('overview')
  const [copied, setCopied] = useState(false)
  useEffect(() => setTab('overview'), [asset?.id])
  if (!asset) return null
  const a = asset
  const p = primaryAction(a, act)
  const cur = statusMeta[a.status].step
  const bars = seeded(a.id, 14, a.calls ? 100 : 0)
  const maxBar = Math.max(1, ...bars)
  const week = Math.round(a.calls * 0.18)
  const skillMd = `---\nname: ${a.slug}\ndescription: ${a.description.slice(0, 60)}…\n---\n\n# ${a.name}\n\n## 角色\n你是一名经验丰富的助理，擅长把零散信息整理为结构化结果。\n\n## 步骤\n1. 读取用户提供的原始材料\n2. 抽取关键信息并去重、校验\n3. 按输出模板生成结果\n4. 标注不确定项，向用户确认\n\n## 输出格式\n- 标题与摘要\n- 关键结论（不超过 5 条）\n- 待办清单（负责人 / 截止时间）`
  const versions = [
    { v: a.version, note: a.status === 'draft' ? '当前草稿' : '当前版本', who: a.owner, when: a.updatedAt, status: a.status },
    ...(a.version !== 'v1.0.0'
      ? [
          { v: 'v1.0.1', note: '优化输出模板，补充边界说明', who: a.owner, when: '2 周前', status: 'offline' as Status },
          { v: 'v1.0.0', note: '首次发布', who: a.owner, when: '1 个月前', status: 'offline' as Status },
        ]
      : []),
  ]

  return (
    <Drawer open onClose={onClose} width="max-w-[780px]">
      <header className="relative overflow-hidden border-b border-line-soft px-6 pt-5">
        <div className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-[radial-gradient(circle,rgb(99_102_241/0.10),transparent_70%)]" />
        <div className="relative flex items-start gap-4">
          <AssetIcon a={a} kind={kind} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-lg font-semibold">{a.name}</h2>
              <StatusTag status={a.status} />
              {a.category && <Tag>{a.category}</Tag>}
            </div>
            <div className="mt-1 flex items-center gap-1.5">
              <Mono>{a.slug}</Mono>
              <button
                aria-label="复制标识"
                onClick={() => {
                  navigator.clipboard?.writeText(a.slug)
                  setCopied(true)
                  setTimeout(() => setCopied(false), 1400)
                }}
                className="rounded p-0.5 text-ink-300 hover:bg-ink-900/5 hover:text-ink-700"
              >
                {copied ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
              </button>
              <span className="text-ink-300">·</span>
              <Mono className="text-ink-500">{a.version}</Mono>
            </div>
          </div>
          <IconButton label="关闭" onClick={onClose}><X /></IconButton>
        </div>

        <div className="relative mt-4 flex items-center gap-2">
          <Button size="sm" variant={a.status === 'online' ? 'secondary' : 'primary'} icon={p.icon} onClick={p.run}>{p.label}</Button>
          <Button size="sm" variant="soft" icon={<Users className="size-3.5" />} onClick={() => act.auth(a)}>授权</Button>
          {a.status === 'draft' && <Button size="sm" icon={<Pencil className="size-3.5" />} onClick={() => act.edit(a)}>编辑</Button>}
          <Menu
            align="left"
            items={moreItems(a, act)}
            trigger={(_, toggle) => (
              <IconButton label="更多操作" tone="outline" onClick={toggle}><MoreHorizontal /></IconButton>
            )}
          />
        </div>

        <nav className="relative mt-4 flex gap-1">
          {([
            ['overview', '概览'],
            ['content', kind === 'skill' ? 'SKILL.md' : '工具清单'],
            ['versions', `版本 ${versions.length}`],
            ['auth', '授权范围'],
          ] as const).map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={cx('relative h-10 px-3 text-[13px] transition', tab === k ? 'font-medium text-ink-900' : 'text-ink-500 hover:text-ink-900')}>
              {l}
              {tab === k && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-600" />}
            </button>
          ))}
        </nav>
      </header>

      <div key={tab} className="scroll-thin flex-1 animate-fade-in overflow-y-auto bg-canvas/40 px-6 py-5">
        {tab === 'overview' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white p-4 shadow-card">
              <ol className="flex items-center">
                {lifecycle.map((l, i) => {
                  const done = a.status !== 'offline' ? i < cur : i < 3
                  const now = i === cur
                  return (
                    <li key={l.s} className="flex flex-1 items-center last:flex-none">
                      <div className="flex items-center gap-2.5">
                        <span className={cx('flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold', now ? 'bg-brand-600 text-white ring-4 ring-brand-100' : done ? 'bg-emerald-500 text-white' : 'bg-ink-900/[0.06] text-ink-400')}>
                          {done && !now ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
                        </span>
                        <div className="whitespace-nowrap">
                          <p className={cx('text-[13px]', now ? 'font-semibold text-ink-900' : 'text-ink-500')}>{l.label}</p>
                          <p className="text-[11px] text-ink-400">{l.hint}</p>
                        </div>
                      </div>
                      {i < lifecycle.length - 1 && <span className={cx('mx-3 h-px flex-1', done ? 'bg-emerald-300' : 'bg-line')} />}
                    </li>
                  )
                })}
              </ol>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-card">
              <p className="mb-1.5 text-xs font-medium text-ink-400">说明</p>
              <p className="text-sm leading-relaxed text-ink-700">{a.description || '暂无说明'}</p>
            </div>

            <div className="grid grid-cols-[1fr_1.2fr] gap-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  ['累计调用', a.calls.toLocaleString()],
                  ['近 7 日', week.toLocaleString()],
                  ['使用成员', a.calls ? Math.max(1, Math.round(a.calls / 60)) : 0],
                  ['成功率', a.calls ? '98.6%' : '—'],
                ].map(([k, v]) => (
                  <div key={k as string} className="rounded-2xl bg-white p-4 shadow-card">
                    <p className="text-xs text-ink-400">{k}</p>
                    <p className="mt-1 text-xl font-semibold tabular-nums">{v}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-col rounded-2xl bg-white p-4 shadow-card">
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-ink-400"><Activity className="size-3.5" />近 14 日调用</p>
                  <span className="text-[11px] text-ink-400">次 / 日</span>
                </div>
                {a.calls ? (
                  <div className="mt-3 flex min-h-24 flex-1 items-end gap-1">
                    {bars.map((b, i) => (
                      <span key={i} title={`${b} 次`} className={cx('flex-1 rounded-t-[3px] transition-colors hover:bg-brand-600', i === bars.length - 1 ? 'bg-brand-500' : 'bg-brand-200')} style={{ height: `${Math.max(6, (b / maxBar) * 100)}%` }} />
                    ))}
                  </div>
                ) : (
                  <p className="flex flex-1 items-center justify-center text-xs text-ink-300">上线后开始统计</p>
                )}
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-x-6 rounded-2xl bg-white px-5 py-2 shadow-card">
              {[
                ['负责人', <span key="o" className="flex items-center gap-2"><Avatar name={a.owner} size="sm" />{a.owner}</span>],
                ['可见范围', <ScopeText key="s" a={a} />],
                ['分类', a.category ?? '通用'],
                [kind === 'skill' ? '文件' : '认证方式', kind === 'skill' ? 'SKILL.md · 2 KB' : a.auth ?? '—'],
                ['最近更新', a.updatedAt],
                ['当前版本', <Mono key="v" className="text-ink-700">{a.version}</Mono>],
              ].map(([k, v], i) => (
                <div key={i} className="flex items-center justify-between border-b border-line-soft py-3 text-[13px] [&:nth-last-child(-n+2)]:border-0">
                  <dt className="text-ink-400">{k}</dt>
                  <dd className="text-ink-900">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {tab === 'content' && kind === 'skill' && (
          <div className="overflow-hidden rounded-2xl bg-white shadow-card">
            <div className="flex items-center gap-2 border-b border-line-soft px-4 py-2.5">
              <FileCode2 className="size-4 text-brand-600" />
              <span className="font-mono text-xs text-ink-700">SKILL.md</span>
              <span className="text-[11px] text-ink-400">{skillMd.split('\n').length} 行</span>
              <div className="flex-1" />
              <Button size="xs" variant="ghost" icon={<Copy className="size-3" />} onClick={() => navigator.clipboard?.writeText(skillMd)}>复制</Button>
              <Button size="xs" variant="ghost" icon={<Download className="size-3" />}>下载</Button>
            </div>
            <pre className="overflow-x-auto py-3 font-mono text-[12.5px] leading-6">
              {skillMd.split('\n').map((line, i) => (
                <div key={i} className="flex hover:bg-brand-25/60">
                  <span className="w-12 shrink-0 pr-4 text-right text-ink-300 select-none">{i + 1}</span>
                  <span className={cx('pr-4', line.startsWith('#') ? 'font-semibold text-brand-700' : line === '---' || /^\w+:/.test(line) ? 'text-violet-600' : 'text-ink-700')}>{line || ' '}</span>
                </div>
              ))}
            </pre>
          </div>
        )}

        {tab === 'content' && kind === 'connector' && (
          <ul className="space-y-2">
            {['search_docs', 'get_library', 'resolve_id', 'list_events', 'create_event', 'delete_event'].map((t) => (
              <li key={t} className="flex items-center gap-3 rounded-xl bg-white p-3.5 shadow-card">
                <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><Wrench className="size-4" /></span>
                <div className="flex-1">
                  <p className="font-mono text-[13px] font-medium">{t}</p>
                  <p className="text-xs text-ink-400">由远程 MCP 自动探测</p>
                </div>
                <Tag tone="green">可用</Tag>
              </li>
            ))}
          </ul>
        )}

        {tab === 'versions' && (
          <div className="rounded-2xl bg-white p-5 shadow-card">
            <ol className="relative space-y-5 border-l border-line pl-6">
              {versions.map((v, i) => (
                <li key={v.v + i} className="relative">
                  <span className={cx('absolute top-1 -left-[29px] size-2.5 rounded-full ring-4 ring-white', i === 0 ? 'bg-brand-600' : 'bg-ink-300')} />
                  <div className="flex items-center gap-2">
                    <Mono className="font-medium text-ink-900">{v.v}</Mono>
                    {i === 0 ? <StatusTag status={v.status} /> : <Tag>历史</Tag>}
                    <span className="ml-auto text-xs text-ink-400">{v.when}</span>
                  </div>
                  <p className="mt-1 text-[13px] text-ink-700">{v.note}</p>
                  <p className="mt-0.5 text-xs text-ink-400">{v.who} 提交</p>
                </li>
              ))}
            </ol>
            {a.status !== 'draft' && (
              <Button className="mt-5" size="sm" icon={<RefreshCw className="size-3.5" />} onClick={() => act.newVersion(a)}>发布新版本</Button>
            )}
          </div>
        )}

        {tab === 'auth' && (
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-card">
              <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Users className="size-5" /></span>
              <div className="flex-1">
                <p className="text-[13px] font-medium">当前可见范围</p>
                <div className="mt-0.5"><ScopeText a={a} /></div>
              </div>
              <Button size="sm" variant="soft" onClick={() => act.auth(a)}>修改授权</Button>
            </div>
            {a.scope.type === 'dept' && (
              <ul className="divide-y divide-line-soft rounded-2xl bg-white px-4 shadow-card">
                {a.scope.depts!.map((d) => (
                  <li key={d} className="flex items-center justify-between py-3 text-[13px]">
                    <span>{d}</span>
                    <span className="text-xs text-ink-400">含子部门</span>
                  </li>
                ))}
              </ul>
            )}
            {a.status !== 'online' && (
              <p className="flex items-center gap-2 rounded-xl bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-800 ring-1 ring-amber-100">
                <TriangleAlert className="size-3.5" />授权范围在上线后生效，当前为「{statusMeta[a.status].label}」。
              </p>
            )}
          </div>
        )}
      </div>

      <footer className="flex items-center gap-2 border-t border-line-soft px-6 py-3 text-xs text-ink-400">
        <span className="flex-1">最近由 {a.owner} 更新于 {a.updatedAt}</span>
        <Button size="sm" variant="ghost" icon={<Trash2 className="size-3.5" />} className="hover:text-rose-600!" onClick={() => act.remove(a)}>删除</Button>
      </footer>
    </Drawer>
  )
}
