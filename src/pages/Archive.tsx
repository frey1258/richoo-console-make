import { useState } from 'react'
import { ChevronRight, Download, Eye, FileText, Folder, FolderOpen, PanelLeftClose, RefreshCw, X } from 'lucide-react'
import { archiveTree, type TreeNode } from '../data'
import { Button, cx, IconButton, PageHeader, Panel, SearchInput, Tag } from '../components/ui'

function find(n: TreeNode, id: string, path: TreeNode[] = []): TreeNode[] | null {
  if (n.id === id) return [...path, n]
  for (const c of n.children ?? []) {
    const r = find(c, id, [...path, n])
    if (r) return r
  }
  return null
}

function Tree({ node, depth, sel, onSel, open, toggle }: { node: TreeNode; depth: number; sel: string; onSel: (id: string) => void; open: Set<string>; toggle: (id: string) => void }) {
  const has = !!node.children?.length
  const isOpen = open.has(node.id)
  const on = sel === node.id
  return (
    <>
      <button
        onClick={() => {
          onSel(node.id)
          if (has && !isOpen) toggle(node.id)
        }}
        style={{ paddingLeft: 8 + depth * 16 }}
        className={cx('group flex h-9 w-full items-center gap-1.5 rounded-lg pr-2 text-[13px] transition', on ? 'bg-brand-50 font-medium text-brand-700' : 'text-ink-700 hover:bg-canvas')}
      >
        <span
          onClick={(e) => {
            e.stopPropagation()
            has && toggle(node.id)
          }}
          className={cx('flex size-4 items-center justify-center rounded text-ink-400', has && 'hover:bg-ink-900/5')}
        >
          {has && <ChevronRight className={cx('size-3.5 transition-transform', isOpen && 'rotate-90')} />}
        </span>
        {isOpen ? <FolderOpen className={cx('size-4 shrink-0', on ? 'text-brand-600' : 'text-ink-400')} /> : <Folder className={cx('size-4 shrink-0', on ? 'text-brand-600' : 'text-ink-400')} />}
        <span className="flex-1 truncate text-left">{node.name}</span>
        <span className="text-xs text-ink-400 tabular-nums">{node.count}</span>
      </button>
      {has && isOpen && node.children!.map((c) => <Tree key={c.id} node={c} depth={depth + 1} sel={sel} onSel={onSel} open={open} toggle={toggle} />)}
    </>
  )
}

export default function Archive() {
  const [sel, setSel] = useState('p1')
  const [open, setOpen] = useState(new Set(['root', 'p1', 'p1-work']))
  const [q, setQ] = useState('')
  const [preview, setPreview] = useState(false)
  const path = find(archiveTree, sel) ?? [archiveTree]
  const cur = path[path.length - 1]
  const toggle = (id: string) => {
    const n = new Set(open)
    n.has(id) ? n.delete(id) : n.add(id)
    setOpen(n)
  }
  const go = (id: string) => {
    setSel(id)
    setOpen((o) => new Set([...o, id]))
  }

  return (
    <>
      <PageHeader
        title="项目资料库"
        description="自动沉淀项目过程中产生的需求、测试与交付文档，按项目目录归档。"
        actions={
          <>
            <SearchInput value={q} onChange={setQ} placeholder="搜索库名、目录名或文件名" className="w-72" />
            <Button icon={<RefreshCw className="size-4" />}>刷新</Button>
          </>
        }
      />
      <div className="flex min-h-[560px] gap-4">
        <Panel className="w-72 shrink-0 self-start p-3">
          <div className="mb-2 flex items-center justify-between px-1">
            <p className="text-[13px] font-semibold">
              目录 <span className="font-normal text-ink-400">· 共 {archiveTree.count} 个文档</span>
            </p>
            <IconButton label="收起目录">
              <PanelLeftClose />
            </IconButton>
          </div>
          <Tree node={archiveTree} depth={0} sel={sel} onSel={setSel} open={open} toggle={toggle} />
        </Panel>

        <Panel className="min-w-0 flex-1 overflow-hidden">
          <div className="flex items-center gap-1 border-b border-line-soft px-5 py-3.5 text-[13px]">
            {path.map((p, i) => (
              <span key={p.id} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="size-3.5 text-ink-300" />}
                <button onClick={() => go(p.id)} className={cx('rounded-md px-1.5 py-0.5', i === path.length - 1 ? 'font-semibold text-ink-900' : 'text-ink-500 hover:bg-canvas hover:text-ink-900')}>
                  {p.name}
                </button>
              </span>
            ))}
            <span className="ml-2 text-xs text-ink-400">
              {cur.children?.length ?? 0} 个目录 / 1 个文件
            </span>
          </div>

          {!!cur.children?.length && (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-2.5 p-5 pb-0">
              {cur.children.map((c) => (
                <button key={c.id} onClick={() => go(c.id)} className="group flex items-center gap-3 rounded-xl p-3 text-left ring-1 ring-line transition hover:bg-brand-25 hover:ring-brand-200">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                    <Folder className="size-4" fill="currentColor" fillOpacity={0.2} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium text-ink-900">{c.name}</span>
                    <span className="text-xs text-ink-400">{c.count} 个文件</span>
                  </span>
                  <ChevronRight className="size-4 text-ink-300 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
                </button>
              ))}
            </div>
          )}

          <div className="p-5">
            <p className="mb-2 text-xs font-medium text-ink-400">文件</p>
            <div className="overflow-hidden rounded-xl ring-1 ring-line">
              <table className="w-full text-left text-[13px]">
                <thead className="bg-canvas/70 text-xs text-ink-400">
                  <tr className="[&>th]:h-9 [&>th]:px-4 [&>th]:font-medium">
                    <th>文件名</th>
                    <th>更新时间</th>
                    <th className="w-28" />
                  </tr>
                </thead>
                <tbody>
                  <tr className="group border-t border-line-soft hover:bg-canvas/60 [&>td]:px-4 [&>td]:py-3">
                    <td>
                      <button onClick={() => setPreview(true)} className="flex items-center gap-3 text-left">
                        <span className="flex size-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                          <FileText className="size-4" />
                        </span>
                        <span>
                          <span className="block font-medium text-ink-900 group-hover:text-brand-700">project.md</span>
                          <span className="text-xs text-ink-400">Work · 项目文件 · v2</span>
                        </span>
                      </button>
                    </td>
                    <td className="text-ink-500 tabular-nums">2026/12/11 10:33</td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <Button size="xs" variant="soft" icon={<Eye className="size-3.5" />} onClick={() => setPreview(true)}>
                          查看
                        </Button>
                        <IconButton label="下载">
                          <Download />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </Panel>

        {preview && (
          <Panel className="w-[360px] shrink-0 animate-slide-in self-start overflow-hidden">
            <div className="flex items-center gap-2 border-b border-line-soft px-4 py-3">
              <FileText className="size-4 text-brand-600" />
              <p className="flex-1 text-[13px] font-semibold">project.md</p>
              <Tag>v2</Tag>
              <IconButton label="关闭预览" onClick={() => setPreview(false)}>
                <X />
              </IconButton>
            </div>
            <div className="space-y-3 p-5 text-[13px] leading-relaxed text-ink-700">
              <h3 className="text-base font-semibold text-ink-900"># richoo 企业版测试</h3>
              <p>本项目用于验证技能管理、连接器管理与知识库三大模块在企业版中的可用性。</p>
              <h4 className="font-semibold text-ink-900">## 里程碑</h4>
              <ul className="list-disc space-y-1 pl-5 text-ink-500">
                <li>1702 · 技能管理测试用例</li>
                <li>1706 · 测试数据准备</li>
                <li>1712 · 阶段一测试报告</li>
              </ul>
            </div>
          </Panel>
        )}
      </div>
    </>
  )
}
