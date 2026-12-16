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
  category?: string
  iconUrl?: string
  iconKey?: string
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

/* ---------------- User center ---------------- */
export type Member = {
  id: string
  name: string
  phone?: string
  dept: string
  activated: boolean
  work: boolean
  console: string[]
  workRoles: string[]
  lastActive: string
}

const cr = ['账号管理员', 'AI资产管理员', '超级管理员']
export const members: Member[] = [
  { id: 'u1', name: 'Fay', dept: 'test-01', activated: false, work: true, console: cr, workRoles: ['普通员工', '项目管理员'], lastActive: '—' },
  { id: 'u2', name: 'Joanne Chien', dept: 'test-01', activated: false, work: true, console: cr, workRoles: ['普通员工', '项目管理员'], lastActive: '—' },
  { id: 'u3', name: '买宇博', dept: 'Development', activated: true, work: true, console: cr.slice(0, 2), workRoles: ['普通员工', '项目管理员'], lastActive: '5 分钟前' },
  { id: 'u4', name: '付晗', dept: 'test-01', phone: '138****2041', activated: true, work: true, console: cr, workRoles: ['普通员工', '项目管理员'], lastActive: '1 小时前' },
  { id: 'u5', name: '刘硕', dept: 'Development', activated: true, work: true, console: cr, workRoles: ['普通员工', '项目管理员'], lastActive: '今天 09:12' },
  { id: 'u6', name: '张临安', dept: 'Development', activated: true, work: true, console: cr, workRoles: ['普通员工', '项目管理员'], lastActive: '昨天' },
  { id: 'u7', name: '张洪征', dept: 'Development', phone: '139****8810', activated: true, work: true, console: [], workRoles: ['普通员工'], lastActive: '昨天' },
  { id: 'u8', name: '王秋蒙', dept: 'Development', activated: true, work: false, console: [], workRoles: [], lastActive: '3 天前' },
  { id: 'u9', name: '林智生', dept: 'QA & Testing', activated: true, work: true, console: ['AI资产管理员'], workRoles: ['普通员工'], lastActive: '2 天前' },
  { id: 'u10', name: '王玲玲', dept: 'Product Design', activated: true, work: true, console: ['账号管理员'], workRoles: ['普通员工'], lastActive: '今天 10:40' },
  { id: 'u11', name: '董陶雷', dept: 'Development', phone: '186****0001', activated: true, work: true, console: cr, workRoles: ['普通员工', '项目管理员'], lastActive: '在线' },
  { id: 'u12', name: '陈思远', dept: 'Development', activated: false, work: false, console: [], workRoles: [], lastActive: '—' },
  { id: 'u13', name: '周可', dept: 'Development', activated: true, work: true, console: [], workRoles: ['普通员工'], lastActive: '1 周前' },
  { id: 'u14', name: '许嘉禾', dept: 'test-01', activated: true, work: true, console: ['账号管理员'], workRoles: ['普通员工'], lastActive: '4 天前' },
]

export const orgTree = {
  name: 'test-01',
  children: [
    { name: 'Development', count: 8 },
    { name: 'Product Design', count: 1 },
    { name: 'QA & Testing', count: 1 },
    { name: 'Sales & Marketing', count: 0 },
  ],
}

export type Level = 'manage' | 'view' | 'none'
export const consoleModules: { group: string; items: string[] }[] = [
  { group: '用户中心', items: ['用户管理', '加入申请', '账号授权', '角色与权限', '企业员工入口'] },
  { group: 'AI 资产', items: ['技能管理', '连接器管理', 'MCP 服务', '模型服务'] },
  { group: '知识库', items: ['知识库', '项目资料库'] },
  { group: '平台服务', items: ['事件中心', '应用服务'] },
  { group: '用量与计费', items: ['坐席和积分', '额度管理'] },
]
export const workModules: { group: string; items: string[] }[] = [
  { group: '基础能力', items: ['AI 对话', '技能使用', '连接器使用', '知识库检索'] },
  { group: '项目协作', items: ['项目空间', '项目成员管理', '项目资料归档'] },
]

export type Role = { id: string; name: string; end: 'console' | 'work'; builtin: boolean; desc: string; members: number; perms: Record<string, Level> }

const all = (mods: { items: string[] }[], pick: (m: string) => Level) =>
  Object.fromEntries(mods.flatMap((g) => g.items).map((m) => [m, pick(m)]))

export const roles: Role[] = [
  {
    id: 'r1', name: '账号管理员', end: 'console', builtin: true, members: 11,
    desc: '负责组织成员、账号来源与角色分配。',
    perms: all(consoleModules, (m) => (['用户管理', '加入申请', '账号授权', '角色与权限', '企业员工入口', '坐席和积分', '额度管理'].includes(m) ? 'manage' : 'none')),
  },
  {
    id: 'r2', name: 'AI资产管理员', end: 'console', builtin: true, members: 11,
    desc: '负责技能、连接器、知识库等 AI 资产的验收与发布。',
    perms: all(consoleModules, (m) => (['技能管理', '连接器管理', '知识库', '项目资料库', 'MCP 服务', '模型服务', '事件中心', '应用服务'].includes(m) ? 'manage' : m === '额度管理' ? 'view' : 'none')),
  },
  { id: 'r3', name: '超级管理员', end: 'console', builtin: true, members: 10, desc: '拥有 Console 全部功能的管理权限。', perms: all(consoleModules, () => 'manage') },
  {
    id: 'r4', name: '普通员工', end: 'work', builtin: true, members: 12,
    desc: '使用 Desktop Work 进行 AI 对话与协作。',
    perms: all(workModules, (m) => (['AI 对话', '技能使用', '连接器使用', '知识库检索', '项目空间'].includes(m) ? 'manage' : m === '项目资料归档' ? 'view' : 'none')),
  },
  { id: 'r5', name: '项目管理员', end: 'work', builtin: true, members: 7, desc: '可创建项目、管理项目成员与资料归档。', perms: all(workModules, () => 'manage') },
]

export type JoinReq = { id: string; name: string; phone: string; time: string; status: 'pending' | 'approved' | 'rejected'; message: string; dept?: string; source: string }
export const joinRequests: JoinReq[] = [
  { id: 'j1', name: '赵一鸣', phone: '137****5521', time: '2026/12/02 14:20', status: 'pending', message: '我是新入职的产品经理，需要使用 Work 进行需求梳理。', source: '邀请链接' },
  { id: 'j2', name: '孙晓', phone: '135****0912', time: '2026/11/28 09:03', status: 'pending', message: '市场部同事推荐加入。', source: '企业 code' },
  { id: 'j3', name: '钱多多', phone: '150****3380', time: '2026/11/20 17:41', status: 'approved', message: '研发部实习生', dept: 'Development', source: '邀请链接' },
  { id: 'j4', name: '李雷', phone: '188****7766', time: '2026/11/18 11:15', status: 'rejected', message: '外部合作方', source: '企业 code' },
]
