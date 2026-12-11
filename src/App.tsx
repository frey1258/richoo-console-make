import { useEffect, useState } from 'react'
import { Hammer } from 'lucide-react'
import { CommandPalette, Sidebar, Topbar, pageTrail, type PageKey } from './components/Shell'
import { Empty, Panel, ToastProvider } from './components/ui'
import AssetPage from './pages/AssetPage'
import { KnowledgeDetail, KnowledgePage } from './pages/Knowledge'
import KnowledgeAuth from './pages/KnowledgeAuth'
import Archive from './pages/Archive'
import Spec from './pages/Spec'
import Users from './pages/Users'
import JoinRequests from './pages/JoinRequests'
import AccountAuth from './pages/AccountAuth'
import Roles from './pages/Roles'
import { initialConnectors, initialKBs, initialSkills, type KB } from './data'

export default function App() {
  const [page, setPage] = useState<PageKey>('users')
  const [kb, setKb] = useState<KB>(initialKBs[0])
  const [cmd, setCmd] = useState(false)

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmd((c) => !c)
      }
    }
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [])

  const go = (p: PageKey) => {
    setPage(p)
    window.scrollTo({ top: 0 })
  }

  let content
  switch (page) {
    case 'skills':
      content = <AssetPage key="skills" kind="skill" initial={initialSkills} />
      break
    case 'connectors':
      content = <AssetPage key="connectors" kind="connector" initial={initialConnectors} />
      break
    case 'knowledge':
      content = (
        <KnowledgePage
          open={(k) => {
            setKb(k)
            go('knowledge-detail')
          }}
        />
      )
      break
    case 'knowledge-detail':
      content = <KnowledgeDetail key={kb.id} kb={kb} back={() => go('knowledge')} />
      break
    case 'knowledge-auth':
      content = <KnowledgeAuth />
      break
    case 'archive':
      content = <Archive />
      break
    case 'users':
      content = <Users />
      break
    case 'join':
      content = <JoinRequests />
      break
    case 'accounts':
      content = <AccountAuth />
      break
    case 'roles':
      content = <Roles />
      break
    case 'spec':
      content = <Spec />
      break
    default:
      content = (
        <Panel>
          <Empty icon={<Hammer />} title={`${pageTrail[page][1]} 正在开发中`} description="这一模块即将上线，敬请期待。" />
        </Panel>
      )
  }

  return (
    <ToastProvider>
      <div className="flex min-h-screen canvas-grid">
        <Sidebar page={page} go={go} />
        <main className="min-w-0 flex-1">
          <Topbar page={page === 'knowledge-detail' ? page : page} onSearch={() => setCmd(true)} />
          <div key={page} className="mx-auto max-w-[1440px] animate-fade-in px-8 pt-4 pb-16">
            {content}
          </div>
        </main>
      </div>
      <CommandPalette open={cmd} onClose={() => setCmd(false)} go={go} />
    </ToastProvider>
  )
}
