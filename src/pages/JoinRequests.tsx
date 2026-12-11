import { useState } from 'react'
import { Ban, Check, Clock, Inbox, Link2, Lock, MessageSquareQuote, Phone, Send, Undo2, X } from 'lucide-react'
import { departments, joinRequests, type JoinReq } from '../data'
import { Avatar, Button, Callout, cx, Empty, Field, Modal, PageHeader, Panel, Pagination, SearchInput, Segmented, Tag, TextArea, useToast } from '../components/ui'

const statusMeta = {
  pending: { label: '待处理', tone: 'amber' as const },
  approved: { label: '已通过', tone: 'green' as const },
  rejected: { label: '已驳回', tone: 'slate' as const },
}

export default function JoinRequests() {
  const toast = useToast()
  const [list, setList] = useState(joinRequests)
  const [tab, setTab] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending')
  const [q, setQ] = useState('')
  const [active, setActive] = useState<string | null>('j1')
  const [reject, setReject] = useState<JoinReq | null>(null)
  const [reason, setReason] = useState('')
  const [page, setPage] = useState(1)

  const shown = list.filter((r) => (tab === 'all' || r.status === tab) && (!q || r.name.includes(q) || r.phone.includes(q)))
  const cur = shown.find((r) => r.id === active) ?? shown[0]
  const count = (s: JoinReq['status']) => list.filter((r) => r.status === s).length

  return (
    <>
      <PageHeader title="加入申请" description="审核员工加入企业的申请，分配部门并开通 Work 服务。" />
      <Callout className="mb-4" icon={<Lock />}>
        企业目录由飞书管理：历史待审核申请可<b className="font-medium">查看或驳回</b>，不能通过。新员工请在飞书中加入组织后自动同步。
      </Callout>

      <div className="mb-4 flex items-center gap-2">
        <Segmented
          value={tab}
          onChange={(v) => { setTab(v); setPage(1) }}
          options={[
            { value: 'pending', label: '待处理', count: count('pending') },
            { value: 'approved', label: '已通过', count: count('approved') },
            { value: 'rejected', label: '已驳回', count: count('rejected') },
            { value: 'all', label: '全部', count: list.length },
          ]}
        />
        <div className="flex-1" />
        <SearchInput value={q} onChange={setQ} placeholder="搜索姓名或手机号" className="w-64" />
      </div>

      {shown.length === 0 ? (
        <Panel>
          <Empty
            icon={<Inbox />}
            title={tab === 'pending' ? '全部处理完毕' : '暂无申请'}
            description={tab === 'pending' ? '目前没有需要你审核的加入申请，新的申请会通过通知提醒你。' : '换个筛选条件看看。'}
          />
        </Panel>
      ) : (
        <div className="grid grid-cols-[360px_1fr] gap-4">
          {/* Inbox list */}
          <Panel className="flex flex-col overflow-hidden">
            <ul className="flex-1 divide-y divide-line-soft">
              {shown.map((r) => {
                const on = cur?.id === r.id
                return (
                  <li key={r.id}>
                    <button
                      onClick={() => setActive(r.id)}
                      className={cx('relative flex w-full items-start gap-3 px-4 py-3.5 text-left transition', on ? 'bg-brand-25' : 'hover:bg-canvas/60')}
                    >
                      {on && <span className="absolute inset-y-3 left-0 w-[3px] rounded-r bg-brand-600" />}
                      <Avatar name={r.name} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[13px] font-semibold">{r.name}</p>
                          <span className="text-[11px] text-ink-400 tabular-nums">{r.time.slice(5, 10)}</span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-ink-500">{r.message}</p>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <Tag tone={statusMeta[r.status].tone} dot pulse={r.status === 'pending'}>{statusMeta[r.status].label}</Tag>
                          <span className="text-[11px] text-ink-400">{r.source}</span>
                        </div>
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className="border-t border-line-soft px-4 py-2.5">
              <Pagination total={shown.length} page={page} size={10} onPage={setPage} />
            </div>
          </Panel>

          {/* Detail */}
          {cur && (
            <Panel key={cur.id} className="flex animate-fade-in flex-col overflow-hidden">
              <div className="flex items-center gap-4 border-b border-line-soft p-6">
                <Avatar name={cur.name} className="size-12! text-base!" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold">{cur.name}</h2>
                    <Tag tone={statusMeta[cur.status].tone} dot>{statusMeta[cur.status].label}</Tag>
                  </div>
                  <div className="mt-1 flex items-center gap-4 text-xs text-ink-500">
                    <span className="flex items-center gap-1"><Phone className="size-3" /><span className="font-mono">{cur.phone}</span></span>
                    <span className="flex items-center gap-1"><Clock className="size-3" />{cur.time}</span>
                    <span className="flex items-center gap-1"><Link2 className="size-3" />通过{cur.source}申请</span>
                  </div>
                </div>
              </div>
              <div className="flex-1 space-y-5 p-6">
                <div>
                  <p className="mb-2 text-xs font-medium text-ink-400">申请信息</p>
                  <div className="flex gap-3 rounded-2xl bg-canvas p-4">
                    <MessageSquareQuote className="size-5 shrink-0 text-brand-300" />
                    <p className="text-sm leading-relaxed text-ink-700">{cur.message}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="分配部门" hint={cur.status === 'pending' ? '目录由飞书管理，暂不可分配' : undefined}>
                    <div className="flex h-9 items-center rounded-ctl bg-canvas px-3 text-sm text-ink-500 ring-1 ring-line">
                      {cur.dept ?? (cur.status === 'pending' ? departments[0] : '—')}
                    </div>
                  </Field>
                  <Field label="Richoo 服务">
                    <div className="flex h-9 items-center gap-2 text-sm">
                      {cur.status === 'approved' ? <Tag tone="green" dot>Work 已开通</Tag> : <Tag>未开通</Tag>}
                    </div>
                  </Field>
                </div>
                {/* Timeline */}
                <div>
                  <p className="mb-2 text-xs font-medium text-ink-400">处理记录</p>
                  <ol className="relative space-y-3 border-l border-line pl-5">
                    <li className="text-[13px]">
                      <span className="absolute -left-[5px] mt-1.5 size-2.5 rounded-full bg-brand-500 ring-4 ring-white" />
                      <b className="font-medium">{cur.name}</b> 提交了申请 <span className="ml-1 text-xs text-ink-400">{cur.time}</span>
                    </li>
                    {cur.status !== 'pending' && (
                      <li className="text-[13px]">
                        <span className={cx('absolute -left-[5px] mt-1.5 size-2.5 rounded-full ring-4 ring-white', cur.status === 'approved' ? 'bg-emerald-500' : 'bg-slate-400')} />
                        <b className="font-medium">董陶雷</b> {cur.status === 'approved' ? '通过了申请' : '驳回了申请'}
                      </li>
                    )}
                  </ol>
                </div>
              </div>
              {cur.status === 'pending' && (
                <footer className="flex items-center gap-2 border-t border-line-soft bg-canvas/60 px-6 py-3.5">
                  <span className="flex flex-1 items-center gap-1.5 text-xs text-ink-400"><Lock className="size-3.5" />通过操作已由飞书目录接管</span>
                  <Button icon={<Ban className="size-4" />} onClick={() => { setReject(cur); setReason('') }}>驳回</Button>
                  <span title="企业目录由飞书管理，不能通过">
                    <Button variant="primary" icon={<Check className="size-4" />} disabled>通过并开通 Work</Button>
                  </span>
                </footer>
              )}
            </Panel>
          )}
        </div>
      )}

      <Modal
        open={!!reject}
        onClose={() => setReject(null)}
        title={`驳回 ${reject?.name} 的申请`}
        description="驳回原因将通过短信通知申请人"
        icon={<Ban />}
        width="max-w-md"
        footer={
          <>
            <Button onClick={() => setReject(null)}>取消</Button>
            <Button
              variant="danger"
              icon={<Send className="size-4" />}
              onClick={() => {
                const r = reject!
                setList((l) => l.map((x) => (x.id === r.id ? { ...x, status: 'rejected' } : x)))
                setReject(null)
                toast({ tone: 'info', title: `已驳回 ${r.name} 的申请`, undo: () => setList((l) => l.map((x) => (x.id === r.id ? { ...x, status: 'pending' } : x))) })
              }}
            >
              确认驳回
            </Button>
          </>
        }
      >
        <div className="mb-3 flex flex-wrap gap-1.5">
          {['非本企业员工', '请通过飞书加入组织', '信息不完整'].map((t) => (
            <button key={t} onClick={() => setReason(t)} className={cx('h-7 rounded-full px-3 text-xs transition', reason === t ? 'bg-ink-900 text-white' : 'bg-canvas text-ink-700 hover:bg-line')}>
              {t}
            </button>
          ))}
        </div>
        <TextArea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="选择常用原因或自行填写（可选）" />
      </Modal>
    </>
  )
}

