export type Status = 'draft' | 'gray' | 'online' | 'offline'

export type Asset = {
  id: string
  name: string
  slug: string
  version: string
  description: string
  status: Status
  scope: { type: 'all' | 'dept' | 'none'; depts?: string[]; members?: number }
  auth?: string
  logo?: string
  updatedAt: string
  owner: string
  calls: number
}

export const statusMeta: Record<Status, { label: string; tone: 'slate' | 'amber' | 'green' | 'rose'; step: number }> = {
  draft: { label: '草稿', tone: 'slate', step: 0 },
  gray: { label: '灰度中', tone: 'amber', step: 1 },
  online: { label: '已上线', tone: 'green', step: 2 },
  offline: { label: '已下线', tone: 'slate', step: 3 },
}

export const initialSkills: Asset[] = [
  {
    id: 's1',
    name: '测试报告制定',
    slug: 'test-report-authoring',
    version: 'v1.0.0',
    description:
      '把用例执行结果、缺陷清单、性能指标等原始测试数据整理核对并汇总为标准测试报告（日报/阶段报告/验收报告），含统计图表与风险结论。',
    status: 'draft',
    scope: { type: 'all' },
    updatedAt: '10 分钟前',
    owner: '董陶雷',
    calls: 0,
  },
  {
    id: 's2',
    name: '待办优先级梳理',
    slug: 'todo-priority-triage',
    version: 'v1.0.2',
    description:
      '把零散的待办清单、邮件片段、群聊记录或会议待办，整理成可执行的优先级列表：抽取并去重任务、补齐截止时间/负责人。',
    status: 'online',
    scope: { type: 'all' },
    updatedAt: '昨天 18:20',
    owner: '王玲玲',
    calls: 1284,
  },
  {
    id: 's3',
    name: '会议纪要整理',
    slug: 'meeting-minutes',
    version: 'v1.0.0',
    description:
      '把零散的会议记录、聊天记录或语音转写文本，整理成结构清晰的会议纪要，提炼明确结论、可执行待办（含负责人与截止时间）。',
    status: 'gray',
    scope: { type: 'dept', depts: ['Product Design'], members: 2 },
    updatedAt: '2 天前',
    owner: '买宇博',
    calls: 96,
  },
  {
    id: 's4',
    name: '关联需求',
    slug: 'link-requirements',
    version: 'v1.0.0',
    description: '自动从需求池中检索与当前任务相关的需求条目，并建立双向关联。',
    status: 'online',
    scope: { type: 'all' },
    updatedAt: '5 天前',
    owner: '董陶雷',
    calls: 312,
  },
]

export const initialConnectors: Asset[] = [
  {
    id: 'c1',
    name: 'Outlook Calendar',
    slug: 'outlook-calendar',
    version: 'v1.0.0',
    description: 'Microsoft Graph 驱动的 Outlook 日历连接器：查询日程与共享日历、创建/修改/删除日程、搜索可约会议室。',
    status: 'draft',
    scope: { type: 'none' },
    auth: '个人 OAuth',
    logo: '#0a64d6',
    updatedAt: '1 小时前',
    owner: '董陶雷',
    calls: 0,
  },
  {
    id: 'c2',
    name: 'richoo',
    slug: 'richoo',
    version: 'v1.0.0',
    description: 'WeKnora 知识库检索、问答、文档管理与 Wiki 浏览。',
    status: 'online',
    scope: { type: 'dept', depts: ['Development'], members: 1 },
    auth: '企业共享密钥',
    logo: '#111827',
    updatedAt: '今天 09:12',
    owner: '王玲玲',
    calls: 5620,
  },
  {
    id: 'c3',
    name: 'Context7',
    slug: 'context7',
    version: 'v1.0.5',
    description: 'Context7 官方远程 MCP：按库 ID 拉取最新版本文档与代码示例，免认证直连。',
    status: 'online',
    scope: { type: 'dept', depts: ['QA & Testing'], members: 1 },
    auth: '免认证',
    logo: '#059669',
    updatedAt: '3 天前',
    owner: '买宇博',
    calls: 830,
  },
  {
    id: 'c4',
    name: '高德地图 MCP',
    slug: 'amap-mcp',
    version: 'v1.0.0',
    description: '高德官方远程 MCP：地理编码、POI 搜索、路径规划、天气与 IP 定位。',
    status: 'offline',
    scope: { type: 'dept', depts: ['Sales & Marketing', 'Development'] },
    auth: '每用户独立 API Key',
    logo: '#2563eb',
    updatedAt: '上周',
    owner: '董陶雷',
    calls: 41,
  },
  {
    id: 'c5',
    name: 'GitHub',
    slug: 'github',
    version: 'v2.1.0',
    description: '读取仓库、Issue 与 Pull Request，支持代码搜索与评论。',
    status: 'gray',
    scope: { type: 'dept', depts: ['Development'] },
    auth: '个人 OAuth',
    logo: '#24292f',
    updatedAt: '4 天前',
    owner: '刘硕',
    calls: 210,
  },
]

export const departments = ['QA & Testing', 'Product Design', 'Sales & Marketing', 'Development']

export const people = [
  { name: '张洪征', id: '1000000000014', dept: 'Development' },
  { name: '刘硕', id: '1000000000041', dept: 'Development' },
  { name: '付晗', id: '1000000000044', dept: 'QA & Testing' },
  { name: '张临安', id: '1000000000045', dept: 'Product Design' },
  { name: '王秋蒙', id: '1000000000046', dept: 'Sales & Marketing' },
  { name: '买宇博', id: '1000000000048', dept: 'Product Design' },
  { name: '林智生', id: '1000000000049', dept: 'QA & Testing' },
  { name: '王玲玲', id: '1000000000052', dept: 'Sales & Marketing' },
  { name: '董陶雷', id: '1000000000001', dept: 'Development' },
]

export type KB = {
  id: string
  name: string
  type: 'doc' | 'faq'
  description: string
  docs: number
  wiki: number
  admins: string[]
  starred: boolean
  recent: boolean
  updatedAt: string
}

export const initialKBs: KB[] = [
  { id: 'k1', name: '1212', type: 'doc', description: '', docs: 1, wiki: 0, admins: ['王玲玲'], starred: false, recent: true, updatedAt: '今天' },
  { id: 'k2', name: 'FAQ', type: 'faq', description: '常见问题标准答复', docs: 0, wiki: 0, admins: ['董陶雷'], starred: true, recent: true, updatedAt: '昨天' },
  { id: 'k3', name: 'test', type: 'doc', description: '', docs: 0, wiki: 0, admins: ['买宇博', '董陶雷'], starred: false, recent: false, updatedAt: '3 天前' },
  { id: 'k4', name: 'taolei', type: 'doc', description: '个人整理的产品资料', docs: 12, wiki: 3, admins: ['董陶雷'], starred: false, recent: true, updatedAt: '5 天前' },
  { id: 'k5', name: 'myb_test2', type: 'doc', description: '', docs: 0, wiki: 0, admins: ['买宇博', '董陶雷'], starred: false, recent: false, updatedAt: '上周' },
]

export type TreeNode = { id: string; name: string; count: number; children?: TreeNode[] }

export const archiveTree: TreeNode = {
  id: 'root',
  name: '项目资料库',
  count: 10,
  children: [
    {
      id: 'p1',
      name: 'richoo企业版测试',
      count: 8,
      children: [
        { id: 'p1-docs', name: 'docs', count: 1 },
        {
          id: 'p1-work',
          name: 'work-items',
          count: 6,
          children: [
            { id: 'w1', name: '1702-技能管理测试用例', count: 1 },
            { id: 'w2', name: '1704-技能管理测试计划', count: 1 },
            { id: 'w3', name: '1706-技能管理测试数据', count: 1 },
            { id: 'w4', name: '1708-技能管理测试结果', count: 1 },
            { id: 'w5', name: '1710-技能管理缺陷复盘', count: 1 },
            { id: 'w6', name: '1712-测试报告-阶段一', count: 1 },
          ],
        },
      ],
    },
    { id: 'p2', name: 'test 01', count: 1 },
    { id: 'p3', name: '陶瓷杯子制作', count: 1 },
  ],
}
