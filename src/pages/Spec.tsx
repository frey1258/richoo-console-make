import { useState } from 'react'
import { Check, MoreHorizontal, Plus, Sparkles, Trash2, Users } from 'lucide-react'
import { Button, Checkbox, Field, IconButton, Kbd, PageHeader, Panel, SearchInput, Segmented, Switch, Tag, TextInput, useToast } from '../components/ui'

function Section({ n, title, desc, children }: { n: string; title: string; desc: string; children: React.ReactNode }) {
  return (
    <section className="grid grid-cols-[220px_1fr] gap-8 border-t border-line py-8 first:border-0 first:pt-0">
      <div>
        <p className="font-mono text-xs text-brand-600">{n}</p>
        <h2 className="mt-1 text-base font-semibold">{title}</h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-ink-500">{desc}</p>
      </div>
      <div>{children}</div>
    </section>
  )
}

export default function Spec() {
  const toast = useToast()
  const [seg, setSeg] = useState('a')
  const [sw, setSw] = useState(true)
  const [cb, setCb] = useState(true)
  const [q, setQ] = useState('')
  return (
    <>
      <PageHeader title="内容区设计规范" description="RICHOO 控制台右侧内容区的统一视觉与交互语言。保持主题色 Indigo 600，强调「一个主操作、渐进披露、即时反馈」。" />
      <Panel className="p-8">
        <Section n="01" title="设计原则" desc="三条贯穿所有页面的判断标准。">
          <div className="grid grid-cols-3 gap-3">
            {[
              ['一卡一主操作', '每张卡片 / 每行只突出下一步最可能的动作（如「发起灰度」），其余收进「更多」菜单。'],
              ['状态即流程', '把草稿 → 灰度 → 上线 → 下线做成可点击的流水线与进度条，状态一眼可读。'],
              ['可撤销优于确认', '低风险操作直接执行并给出撤销 Toast；只有不可逆操作才弹确认并要求输入标识。'],
            ].map(([t, d]) => (
              <div key={t} className="rounded-xl bg-canvas p-4">
                <p className="text-[13px] font-semibold">{t}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-500">{d}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section n="02" title="色彩" desc="主题色只用于主操作、选中与焦点；语义色只用于状态。">
          <div className="flex gap-2">
            {['brand-25', 'brand-50', 'brand-100', 'brand-200', 'brand-400', 'brand-500', 'brand-600', 'brand-700', 'brand-800'].map((c) => (
              <div key={c} className="flex-1">
                <div className="h-14 rounded-lg ring-1 ring-ink-900/5" style={{ background: `var(--color-${c})` }} />
                <p className="mt-1.5 font-mono text-[11px] text-ink-500">{c.replace('brand-', '')}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Tag tone="slate" dot>草稿</Tag>
            <Tag tone="amber" dot pulse>灰度中</Tag>
            <Tag tone="green" dot>已上线</Tag>
            <Tag tone="slate" dot>已下线</Tag>
            <Tag tone="brand">Wiki 文档</Tag>
            <Tag tone="sky">FAQ 问答</Tag>
            <Tag tone="violet">AI</Tag>
            <Tag tone="rose">危险</Tag>
          </div>
        </Section>

        <Section n="03" title="字体层级" desc="Inter + 苹方；标识与版本统一用等宽字体。">
          <div className="space-y-3">
            {[
              ['页面标题', 'text-[26px] font-semibold tracking-tight', '26 / Semibold'],
              ['区块标题', 'text-base font-semibold', '16 / Semibold'],
              ['卡片标题', 'text-[15px] font-semibold', '15 / Semibold'],
              ['正文', 'text-[13px] text-ink-700', '13 / Regular'],
              ['辅助说明', 'text-xs text-ink-400', '12 / Regular'],
            ].map(([n, c, m]) => (
              <div key={n} className="flex items-baseline justify-between border-b border-dashed border-line-soft pb-2">
                <span className={c}>{n} 技能管理 Skill</span>
                <span className="font-mono text-[11px] text-ink-400">{m}</span>
              </div>
            ))}
            <span className="font-mono text-xs text-ink-400">test-report-authoring · v1.0.0</span>
          </div>
        </Section>

        <Section n="04" title="间距与圆角" desc="4px 栅格。控件 10、卡片 16、浮层 20，越大的容器越圆。">
          <div className="flex items-end gap-4">
            {[4, 8, 12, 16, 20, 24, 32].map((s) => (
              <div key={s} className="text-center">
                <div className="rounded bg-brand-200" style={{ width: s, height: s }} />
                <p className="mt-1.5 font-mono text-[11px] text-ink-400">{s}</p>
              </div>
            ))}
            <div className="ml-8 flex gap-3">
              {[
                ['控件', 'rounded-ctl', 10],
                ['卡片', 'rounded-card', 16],
                ['浮层', 'rounded-panel', 20],
              ].map(([n, c, v]) => (
                <div key={n as string} className="text-center">
                  <div className={`size-14 bg-white shadow-card ${c}`} />
                  <p className="mt-1.5 text-[11px] text-ink-400">
                    {n} {v}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-ink-500">
            <li>页面内边距 32 · 页头与内容 24</li>
            <li>卡片内边距 20 · 卡片间距 16</li>
            <li>表单字段间距 20 · 标签与控件 6</li>
            <li>控件高度 md 36 / sm 32 / xs 28</li>
          </ul>
        </Section>

        <Section n="05" title="按钮" desc="每个区域最多一个 Primary。AI 能力使用渐变按钮，与普通主操作区分。">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="ai" icon={<Sparkles className="size-4" />}>AI 创建</Button>
            <Button variant="primary" icon={<Plus className="size-4" />}>主操作</Button>
            <Button>次操作</Button>
            <Button variant="soft" icon={<Users className="size-4" />}>授权</Button>
            <Button variant="ghost">文字按钮</Button>
            <Button variant="danger" icon={<Trash2 className="size-4" />}>删除</Button>
            <Button variant="primary" loading>保存中</Button>
            <IconButton label="更多" tone="outline"><MoreHorizontal /></IconButton>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <Button size="md">MD 36</Button>
            <Button size="sm">SM 32</Button>
            <Button size="xs">XS 28</Button>
          </div>
        </Section>

        <Section n="06" title="表单控件" desc="焦点统一 2px 主题色描边；错误信息替换提示文案出现在字段下方。">
          <div className="grid grid-cols-2 gap-5">
            <Field label="名称" required hint="2–80 个字符">
              <TextInput placeholder="请输入" />
            </Field>
            <Field label="标识" required error="以小写字母开头">
              <TextInput defaultValue="Meeting" invalid className="font-mono text-[13px]" />
            </Field>
            <SearchInput value={q} onChange={setQ} placeholder="搜索…" />
            <div className="flex items-center gap-5">
              <Segmented value={seg} onChange={setSeg} options={[{ value: 'a', label: '文档' }, { value: 'b', label: '问答' }]} />
              <Switch checked={sw} onChange={setSw} />
              <Checkbox checked={cb} onChange={setCb} />
            </div>
          </div>
        </Section>

        <Section n="07" title="浮层选择" desc="根据任务重量选择容器，避免所有事情都用居中弹窗。">
          <div className="overflow-hidden rounded-xl ring-1 ring-line">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-canvas text-xs text-ink-400">
                <tr className="[&>th]:h-9 [&>th]:px-4 [&>th]:font-medium">
                  <th>容器</th>
                  <th>适用</th>
                  <th>示例</th>
                </tr>
              </thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-line-soft [&_td]:px-4 [&_td]:py-2.5">
                <tr><td className="font-medium">分步弹窗</td><td className="text-ink-500">需要多步填写的创建 / 编辑</td><td>手动创建 Skill、新建连接器</td></tr>
                <tr><td className="font-medium">侧边抽屉</td><td className="text-ink-500">需对照背景内容、可长时间停留</td><td>授权、AI 创建会话</td></tr>
                <tr><td className="font-medium">单页弹窗</td><td className="text-ink-500">字段 ≤ 5 的轻量表单</td><td>新建知识库、导入 FAQ</td></tr>
                <tr><td className="font-medium">确认对话框</td><td className="text-ink-500">不可逆且影响他人的操作</td><td>删除已上线资产</td></tr>
                <tr><td className="font-medium">Toast + 撤销</td><td className="text-ink-500">可逆的状态变更</td><td>上线 / 下线 / 删除草稿</td></tr>
                <tr><td className="font-medium">浮动操作条</td><td className="text-ink-500">多选后的批量操作</td><td>批量授权、批量上线</td></tr>
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <Button
              onClick={() => toast({ tone: 'success', title: '「会议纪要整理」已上线', undo: () => {} })}
              icon={<Check className="size-4" />}
            >
              试一下 Toast
            </Button>
            <span className="flex items-center gap-1.5 text-xs text-ink-400">
              全局搜索 <Kbd>⌘</Kbd>
              <Kbd>K</Kbd> · 关闭浮层 <Kbd>Esc</Kbd>
            </span>
          </div>
        </Section>
      </Panel>
    </>
  )
}
