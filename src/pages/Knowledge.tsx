import { useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  Clock,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Filter,
  Folder,
  FolderPlus,
  Image,
  KeyRound,
  LayoutGrid,
  Link2,
  List,
  MessageSquareText,
  MoreHorizontal,
  PanelLeftClose,
  Pencil,
  Plus,
  Settings2,
  Star,
  Tag as TagIcon,
  Trash2,
  Upload,
  UploadCloud,
  X,
} from 'lucide-react'
import { initialKBs, people, type KB } from '../data'
import {
  Avatar,
  BulkBar,
  Button,
  Checkbox,
  cx,
  Empty,
  Field,
  IconButton,
  Menu,
  Modal,
  PageHeader,
  Panel,
  SearchInput,
  Segmented,
  Tag,
  TextArea,
  TextInput,
  useToast,
} from '../components/ui'

/* ---------------- List ---------------- */
function KBCard({ kb, onOpen, onStar, onDelete }: { kb: KB; onOpen: () => void; onStar: () => void; onDelete: () => void }) {
  const faq = kb.type === 'faq'
  return (
    <article
      onClick={onOpen}
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-card bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
    >
      <div
        className={cx(
          'pointer-events-none absolute -top-10 -right-10 size-32 rounded-full opacity-60 blur-2xl transition-opacity group-hover:opacity-100',
          faq ? 'bg-sky-100' : 'bg-brand-100',
        )}
      />
      <header className="relative flex items-start justify-between">
        <div
          className={cx(
            'flex size-11 items-center justify-center rounded-xl ring-1',
            faq ? 'bg-sky-50 text-sky-600 ring-sky-100' : 'bg-brand-50 text-brand-600 ring-brand-100',
          )}
        >
          {faq ? <MessageSquareText className="size-5" /> : <BookOpen className="size-5" />}
        </div>
        <div className="flex items-center gap-0.5">
          <IconButton
            label={kb.starred ? '取消收藏' : '收藏'}
            onClick={(e) => {
              e.stopPropagation()
              onStar()
            }}
            className={kb.starred ? 'text-amber-500! hover:text-amber-600!' : 'opacity-0 group-hover:opacity-100'}
          >
            <Star fill={kb.starred ? 'currentColor' : 'none'} />
          </IconButton>
          <Menu
            items={[
              { label: '知识库设置', icon: <Settings2 />, onClick: () => {} },
              { label: '授权管理', icon: <KeyRound />, onClick: () => {} },
              { label: '复制链接', icon: <Link2 />, onClick: () => {} },
              'divider',
              { label: '删除知识库', icon: <Trash2 />, danger: true, onClick: onDelete },
            ]}
            trigger={(_, toggle) => (
              <IconButton label="更多" onClick={toggle}>
                <MoreHorizontal />
              </IconButton>
            )}
          />
        </div>
      </header>
      <div className="relative mt-4 flex items-center gap-2">
        <h3 className="truncate text-base font-semibold text-ink-900">{kb.name}</h3>
        <Tag tone={faq ? 'sky' : 'brand'}>{faq ? 'FAQ 问答' : 'Wiki 文档'}</Tag>
      </div>
      <p className={cx('relative mt-1 line-clamp-1 text-[13px]', kb.description ? 'text-ink-500' : 'text-ink-300')}>
        {kb.description || '暂无描述'}
      </p>

      <dl className="relative mt-5 grid grid-cols-3 gap-2 rounded-xl bg-canvas/80 p-3">
        {(faq
          ? [
              ['问答', 0],
              ['标签', 0],
              ['命中', '—'],
            ]
          : [
              ['文档', kb.docs],
              ['Wiki', kb.wiki],
              ['目录', kb.docs ? 1 : 0],
            ]
        ).map(([k, v]) => (
          <div key={k as string}>
            <dt className="text-[11px] text-ink-400">{k}</dt>
            <dd className="mt-0.5 text-sm font-semibold text-ink-900 tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>

      <footer className="relative mt-4 flex items-center justify-between text-xs text-ink-400">
        <div className="flex items-center gap-2">
          <div className="flex -space-x-1.5">
            {kb.admins.map((a) => (
              <Avatar key={a} name={a} size="sm" className="ring-2 ring-white" />
            ))}
          </div>
          <span className="truncate">{kb.admins.join('、')}</span>
        </div>
        <span className="flex items-center gap-1">
          <Clock className="size-3" />
          {kb.updatedAt}
        </span>
      </footer>
    </article>
  )
}

export function KnowledgePage({ open }: { open: (kb: KB) => void }) {
  const toast = useToast()
  const [list, setList] = useState(initialKBs)
  const [tab, setTab] = useState<'all' | 'star' | 'recent'>('all')
  const [type, setType] = useState<'all' | 'doc' | 'faq'>('all')
  const [q, setQ] = useState('')
  const [newOpen, setNewOpen] = useState(false)

  const shown = list.filter(
    (k) =>
      (tab === 'all' || (tab === 'star' ? k.starred : k.recent)) &&
      (type === 'all' || k.type === type) &&
      (!q || k.name.toLowerCase().includes(q.toLowerCase())),
  )

  return (
    <>
      <PageHeader
        title="知识库"
        description="管理文档、Wiki 和结构化问答，为企业 AI 提供可信的知识来源。"
        actions={
          <>
            <Button icon={<KeyRound className="size-4" />}>知识库授权</Button>
            <Button variant="primary" icon={<Plus className="size-4" />} onClick={() => setNewOpen(true)}>
              新建知识库
            </Button>
          </>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'all', label: '全部', count: list.length },
            { value: 'star', label: '收藏', count: list.filter((k) => k.starred).length, icon: <Star /> },
            { value: 'recent', label: '最近', count: list.filter((k) => k.recent).length, icon: <Clock /> },
          ]}
        />
        <div className="flex-1" />
        <SearchInput value={q} onChange={setQ} placeholder="搜索库名、目录名或文件名" className="w-72" />
        <Segmented
          value={type}
          onChange={setType}
          options={[
            { value: 'all', label: '全部类型' },
            { value: 'doc', label: '文档' },
            { value: 'faq', label: '问答' },
          ]}
        />
      </div>

      {shown.length === 0 ? (
        <Panel>
          <Empty
            icon={tab === 'star' ? <Star /> : <BookOpen />}
            title={tab === 'star' ? '还没有收藏的知识库' : '没有匹配的知识库'}
            description={tab === 'star' ? '点击卡片右上角的星标，常用知识库会出现在这里。' : '换个关键词试试，或新建一个知识库。'}
          />
        </Panel>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
          {shown.map((kb) => (
            <KBCard
              key={kb.id}
              kb={kb}
              onOpen={() => open(kb)}
              onStar={() => setList((l) => l.map((x) => (x.id === kb.id ? { ...x, starred: !x.starred } : x)))}
              onDelete={() => {
                setList((l) => l.filter((x) => x.id !== kb.id))
                toast({ tone: 'danger', title: `已删除知识库「${kb.name}」`, undo: () => setList((l) => [...l, kb]) })
              }}
            />
          ))}
        </div>
      )}

      <NewKBModal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        onCreate={(kb) => {
          setList((l) => [kb, ...l])
          setNewOpen(false)
          toast({ tone: 'success', title: `知识库「${kb.name}」已创建` })
        }}
      />
    </>
  )
}

function NewKBModal({ open, onClose, onCreate }: { open: boolean; onClose: () => void; onCreate: (kb: KB) => void }) {
  const [type, setType] = useState<'doc' | 'faq'>('doc')
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [admins, setAdmins] = useState<string[]>(['董陶雷'])
  const [touched, setTouched] = useState(false)
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="新建知识库"
      description="文件存储由 Richoo 运营配置"
      icon={<BookOpen />}
      width="max-w-2xl"
      footer={
        <>
          <Button onClick={onClose}>取消</Button>
          <Button
            variant="primary"
            onClick={() => {
              setTouched(true)
              if (!name || !admins.length) return
              onCreate({ id: String(Date.now()), name, type, description: desc, docs: 0, wiki: 0, admins, starred: false, recent: true, updatedAt: '刚刚' })
              setName('')
              setDesc('')
              setTouched(false)
            }}
          >
            创建知识库
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <Field label="知识库类型" hint="创建后类型不可更改">
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { k: 'doc' as const, icon: <FileText />, t: '文档型', d: '管理原件：支持上传、预览和下载，可生成 Wiki' },
              { k: 'faq' as const, icon: <MessageSquareText />, t: '问答型', d: '导入并维护结构化问答，适合客服与标准答复' },
            ].map((o) => (
              <button
                key={o.k}
                onClick={() => setType(o.k)}
                className={cx(
                  'flex items-start gap-3 rounded-xl p-4 text-left transition',
                  type === o.k ? 'bg-brand-25 shadow-[0_0_0_1.5px_var(--color-brand-500)]' : 'ring-1 ring-line hover:ring-ink-300',
                )}
              >
                <span className={cx('flex size-9 items-center justify-center rounded-lg [&_svg]:size-[18px]', type === o.k ? 'bg-brand-600 text-white' : 'bg-canvas text-ink-500')}>
                  {o.icon}
                </span>
                <span>
                  <span className="block text-sm font-medium">{o.t}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-ink-400">{o.d}</span>
                </span>
              </button>
            ))}
          </div>
        </Field>
        <Field label="知识库名称" required error={touched && !name ? '请输入知识库名称' : ''}>
          <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="例如：产品手册" invalid={touched && !name} autoFocus />
        </Field>
        <Field label="知识库管理员" required hint="管理员将接收知识冲突通知">
          <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-ctl px-1.5 py-1 ring-1 ring-line">
            {admins.map((a) => (
              <span key={a} className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-canvas pr-1 pl-1 text-[13px]">
                <Avatar name={a} size="sm" className="size-5! text-[10px]!" />
                {a}
                <button aria-label={`移除 ${a}`} onClick={() => setAdmins(admins.filter((x) => x !== a))} className="rounded p-0.5 text-ink-400 hover:bg-white hover:text-ink-900">
                  <X className="size-3" />
                </button>
              </span>
            ))}
            <Menu
              align="left"
              items={people
                .filter((p) => !admins.includes(p.name))
                .slice(0, 6)
                .map((p) => ({ label: p.name, hint: p.dept, onClick: () => setAdmins([...admins, p.name]) }))}
              trigger={(_, toggle) => (
                <button onClick={toggle} className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[13px] text-brand-600 hover:bg-brand-50">
                  <Plus className="size-3.5" /> 添加
                </button>
              )}
            />
          </div>
        </Field>
        <Field label="知识库描述" extra={<span className="text-xs text-ink-300 tabular-nums">{desc.length}/200</span>}>
          <TextArea value={desc} maxLength={200} onChange={(e) => setDesc(e.target.value)} placeholder="可选，帮助成员了解用途" />
        </Field>
      </div>
    </Modal>
  )
}

/* ---------------- Detail ---------------- */
const docs = [
  { id: 'd1', name: '技能管理功能测试用例.xlsx', kind: 'sheet', uploader: '初始管理员', time: '2026/12/11 06:07', status: '原件已保存', size: '248 KB', tags: [] as string[] },
  { id: 'd2', name: '企业版需求说明书 v3.pdf', kind: 'doc', uploader: '董陶雷', time: '2026/12/10 17:22', status: '解析完成', size: '1.8 MB', tags: ['需求'] },
  { id: 'd3', name: '接口约定.md', kind: 'doc', uploader: '买宇博', time: '2026/12/09 11:03', status: '解析中', size: '32 KB', tags: ['研发', 'API'] },
]

export function KnowledgeDetail({ kb, back }: { kb: KB; back: () => void }) {
  const toast = useToast()
  const faq = kb.type === 'faq'
  const [tab, setTab] = useState<'doc' | 'wiki' | 'gallery'>('doc')
  const [q, setQ] = useState('')
  const [view, setView] = useState<'list' | 'grid'>('list')
  const [sel, setSel] = useState<Set<string>>(new Set())
  const [treeOpen, setTreeOpen] = useState(true)
  const [importOpen, setImportOpen] = useState(false)
  const rows = useMemo(() => docs.filter((d) => !q || d.name.includes(q)), [q])
  const all = rows.length > 0 && rows.every((r) => sel.has(r.id))

  return (
    <>
      <div className="mb-5 flex items-center gap-3">
        <IconButton label="返回知识库" tone="outline" onClick={back}>
          <ArrowLeft />
        </IconButton>
        <div className={cx('flex size-10 items-center justify-center rounded-xl', faq ? 'bg-sky-50 text-sky-600' : 'bg-brand-50 text-brand-600')}>
          {faq ? <MessageSquareText className="size-5" /> : <BookOpen className="size-5" />}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight">{kb.name}</h1>
            <Tag tone={faq ? 'sky' : 'brand'}>{faq ? 'FAQ 知识库' : 'Wiki 文档库'}</Tag>
          </div>
          <p className="text-xs text-ink-400">管理员 · {kb.admins.join('、')}</p>
        </div>
        {!faq && (
          <div className="ml-6">
            <Segmented
              value={tab}
              onChange={setTab}
              options={[
                { value: 'doc', label: '文档', icon: <FileText /> },
                { value: 'wiki', label: 'Wiki', icon: <BookOpen /> },
                { value: 'gallery', label: '画廊', icon: <Image /> },
              ]}
            />
          </div>
        )}
        <div className="flex-1" />
        <Button icon={<Settings2 className="size-4" />}>知识库设置</Button>
        {faq && (
          <Button variant="primary" icon={<Upload className="size-4" />} onClick={() => setImportOpen(true)}>
            批量导入 FAQ
          </Button>
        )}
      </div>

      {faq ? (
        <Panel>
          <Empty
            icon={<MessageSquareText />}
            title="还没有问答条目"
            description="支持 JSON、CSV、XLSX 批量导入，也可以逐条手动添加。"
            action={
              <div className="flex gap-2">
                <Button icon={<Plus className="size-4" />}>手动添加</Button>
                <Button variant="primary" icon={<Upload className="size-4" />} onClick={() => setImportOpen(true)}>
                  批量导入
                </Button>
              </div>
            }
          />
        </Panel>
      ) : (
        <div className="flex gap-4">
          {treeOpen && (
            <Panel className="w-60 shrink-0 self-start p-3">
              <div className="mb-2 flex items-center justify-between px-1">
                <p className="text-[13px] font-semibold">
                  目录 <span className="font-normal text-ink-400">· {docs.length} 个文档</span>
                </p>
                <IconButton label="收起目录" onClick={() => setTreeOpen(false)}>
                  <PanelLeftClose />
                </IconButton>
              </div>
              {[
                { n: '全部文档', c: docs.length, on: true },
                { n: '需求', c: 1 },
                { n: '研发', c: 1 },
                { n: '测试', c: 1 },
              ].map((f) => (
                <button key={f.n} className={cx('flex h-9 w-full items-center gap-2 rounded-lg px-2 text-[13px]', f.on ? 'bg-brand-50 font-medium text-brand-700' : 'text-ink-700 hover:bg-canvas')}>
                  <Folder className={cx('size-4', f.on ? 'text-brand-600' : 'text-ink-400')} />
                  <span className="flex-1 text-left">{f.n}</span>
                  <span className="text-xs text-ink-400 tabular-nums">{f.c}</span>
                </button>
              ))}
              <button className="mt-2 flex h-9 w-full items-center gap-2 rounded-lg border border-dashed border-line px-2 text-[13px] text-ink-500 hover:border-brand-300 hover:text-brand-700">
                <FolderPlus className="size-4" /> 新建目录
              </button>
            </Panel>
          )}
          <Panel className="min-w-0 flex-1 overflow-hidden">
            <div className="flex items-center gap-2 border-b border-line-soft px-4 py-3">
              {!treeOpen && (
                <IconButton label="展开目录" onClick={() => setTreeOpen(true)}>
                  <Folder />
                </IconButton>
              )}
              <p className="text-[13px] text-ink-500">
                <b className="font-semibold text-ink-900">全部文档</b> · {rows.length} 个
              </p>
              <div className="flex-1" />
              <SearchInput value={q} onChange={setQ} placeholder="搜索文档名称…" className="w-56" />
              <Button icon={<Filter className="size-3.5 text-ink-400" />}>筛选</Button>
              <Segmented
                value={view}
                onChange={setView}
                options={[
                  { value: 'list', label: <List aria-label="列表" className="size-4" /> },
                  { value: 'grid', label: <LayoutGrid aria-label="网格" className="size-4" /> },
                ]}
              />
              <Menu
                items={[
                  { label: '上传文件', icon: <Upload />, hint: '⌘U', onClick: () => {} },
                  { label: '上传文件夹', icon: <FolderPlus />, onClick: () => {} },
                  { label: '从链接导入', icon: <Link2 />, onClick: () => {} },
                ]}
                trigger={(_, toggle) => (
                  <Button variant="primary" iconRight={<ChevronDown className="size-3.5 opacity-70" />} icon={<Plus className="size-4" />} onClick={toggle}>
                    添加文档
                  </Button>
                )}
              />
            </div>
            <table className="w-full text-left text-[13px]">
              <thead className="text-xs text-ink-400">
                <tr className="[&>th]:h-10 [&>th]:px-4 [&>th]:font-medium">
                  <th className="w-10">
                    <Checkbox checked={all} indeterminate={!all && sel.size > 0} onChange={(v) => setSel(new Set(v ? rows.map((r) => r.id) : []))} label="全选" />
                  </th>
                  <th>文件名</th>
                  <th>上传人</th>
                  <th>时间</th>
                  <th>状态</th>
                  <th>标签</th>
                  <th className="w-24" />
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => {
                  const on = sel.has(d.id)
                  return (
                    <tr key={d.id} className={cx('group border-t border-line-soft [&>td]:px-4 [&>td]:py-3', on ? 'bg-brand-25' : 'hover:bg-canvas/60')}>
                      <td>
                        <Checkbox
                          checked={on}
                          onChange={(v) => {
                            const n = new Set(sel)
                            v ? n.add(d.id) : n.delete(d.id)
                            setSel(n)
                          }}
                        />
                      </td>
                      <td>
                        <div className="flex items-center gap-3">
                          <span className={cx('flex size-8 items-center justify-center rounded-lg', d.kind === 'sheet' ? 'bg-emerald-50 text-emerald-600' : 'bg-brand-50 text-brand-600')}>
                            {d.kind === 'sheet' ? <FileSpreadsheet className="size-4" /> : <FileText className="size-4" />}
                          </span>
                          <div>
                            <p className="font-medium text-ink-900">{d.name}</p>
                            <p className="text-xs text-ink-400">{d.size}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="flex items-center gap-2">
                          <Avatar name={d.uploader} size="sm" />
                          {d.uploader}
                        </span>
                      </td>
                      <td className="text-ink-500 tabular-nums">{d.time}</td>
                      <td>
                        <Tag dot pulse={d.status === '解析中'} tone={d.status === '解析完成' ? 'green' : d.status === '解析中' ? 'sky' : 'amber'}>
                          {d.status}
                        </Tag>
                      </td>
                      <td>
                        <div className="flex flex-wrap gap-1">
                          {d.tags.map((t) => (
                            <Tag key={t}>{t}</Tag>
                          ))}
                          <button className="inline-flex h-[22px] items-center gap-0.5 rounded-md border border-dashed border-line px-1.5 text-xs text-ink-400 opacity-0 transition group-hover:opacity-100 hover:border-brand-300 hover:text-brand-600">
                            <TagIcon className="size-3" />
                            标签
                          </button>
                        </div>
                      </td>
                      <td>
                        <div className="flex justify-end gap-0.5 opacity-0 transition group-hover:opacity-100">
                          <IconButton label="预览">
                            <Eye />
                          </IconButton>
                          <IconButton label="下载">
                            <Download />
                          </IconButton>
                          <Menu
                            items={[
                              { label: '重命名', icon: <Pencil />, onClick: () => {} },
                              { label: '移动到', icon: <Folder />, onClick: () => {} },
                              'divider',
                              { label: '删除', icon: <Trash2 />, danger: true, onClick: () => toast({ tone: 'danger', title: `已删除 ${d.name}` }) },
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
            <div className="flex items-center justify-between border-t border-line-soft px-4 py-3 text-xs text-ink-400">
              <span>拖拽文件到此处即可上传</span>
              <span>共 {rows.length} 个文档</span>
            </div>
          </Panel>
        </div>
      )}

      <BulkBar count={sel.size} onClear={() => setSel(new Set())}>
        <Button size="sm" variant="ghost" icon={<Download className="size-3.5" />}>
          下载
        </Button>
        <Button size="sm" variant="ghost" icon={<Folder className="size-3.5" />}>
          移动
        </Button>
        <Button size="sm" variant="ghost" icon={<Trash2 className="size-3.5" />}>
          删除
        </Button>
      </BulkBar>
      <FAQImportModal open={importOpen} onClose={() => setImportOpen(false)} />
    </>
  )
}

function FAQImportModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mode, setMode] = useState<'append' | 'replace'>('append')
  const [file, setFile] = useState<File | null>(null)
  const [drag, setDrag] = useState(false)
  const ref = useRef<HTMLInputElement>(null)
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="批量导入 FAQ"
      description="每批最多 50 条、256 KiB"
      icon={<Upload />}
      width="max-w-xl"
      footer={
        <>
          <Button variant="link" icon={<Download className="size-3.5" />} className="mr-auto text-[13px]">
            下载 CSV 示例
          </Button>
          <Button onClick={onClose}>取消</Button>
          <Button variant="primary" disabled={!file}>
            预览问答
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <Field label="导入模式" hint={mode === 'replace' ? '将清空现有问答后再导入，请谨慎操作。' : '新问答会追加到现有条目之后。'}>
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: 'append', label: '追加导入' },
              { value: 'replace', label: '覆盖导入' },
            ]}
          />
        </Field>
        <input ref={ref} type="file" accept=".json,.csv,.xlsx,.xls" hidden onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        {file ? (
          <div className="flex items-center gap-3 rounded-xl bg-canvas p-3.5">
            <span className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <FileSpreadsheet className="size-5" />
            </span>
            <div className="flex-1">
              <p className="text-[13px] font-medium">{file.name}</p>
              <p className="text-xs text-ink-400">{(file.size / 1024).toFixed(1)} KB · 待预览</p>
            </div>
            <IconButton label="移除文件" onClick={() => setFile(null)}>
              <X />
            </IconButton>
          </div>
        ) : (
          <button
            onClick={() => ref.current?.click()}
            onDragOver={(e) => {
              e.preventDefault()
              setDrag(true)
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDrag(false)
              setFile(e.dataTransfer.files[0] ?? null)
            }}
            className={cx(
              'flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 transition',
              drag ? 'border-brand-500 bg-brand-25' : 'border-line hover:border-brand-300 hover:bg-brand-25/50',
            )}
          >
            <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-brand-600 shadow-card">
              <UploadCloud className="size-5" />
            </span>
            <span className="text-sm font-medium text-ink-900">拖拽文件到这里，或点击选择</span>
            <span className="text-xs text-ink-400">支持 JSON、CSV、XLSX、XLS · 标签可留空，填写时须使用本库已有标签</span>
          </button>
        )}
      </div>
    </Modal>
  )
}
