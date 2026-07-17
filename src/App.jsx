import { useState } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import Sidebar from './components/Sidebar'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import ForoPage from './pages/ForoPage'
import VotacionPage from './pages/VotacionPage'
import { QuejasPage, ActasPage, CuotasPage, DeliberacionPage, AdminPage } from './pages/OtherPages'
import OnboardingFlow from './components/onboarding/OnboardingFlow'
import ChatApp from './chat/ChatApp'
import { Menu, Bell } from 'lucide-react'
import './index.css'

const PAGES = (nav) => ({
  '/dashboard': <Dashboard onNavigate={nav} />,
  '/foro': <ForoPage onNavigate={nav} />,
  '/deliberacion': <DeliberacionPage onNavigate={nav} />,
  '/votacion': <VotacionPage />,
  '/quejas': <QuejasPage />,
  '/actas': <ActasPage />,
  '/cuotas': <CuotasPage />,
  '/admin': <AdminPage />,
  '/registro-identidad': <OnboardingFlow onCompletado={() => nav('/dashboard')} />,
})

const TITLES = {'/dashboard':'Panel general','/foro':'Foro abierto','/deliberacion':'Deliberación','/votacion':'Votación activa','/quejas':'Quejas','/actas':'Actas y acuerdos','/cuotas':'Cuotas','/admin':'Administrador','/registro-identidad':'Registro de identidad'}

function AppInner() {
  const { user, setSidebarOpen, sidebarOpen } = useApp()
  const [path, setPath] = useState('/dashboard')
  if (!user) return <AuthPage />
  return <ChatApp />
  // Interfaz clásica (conservada):
  // eslint-disable-next-line no-unreachable
  const pages = PAGES(setPath)
  return (
    <div className="app-layout">
      <Sidebar currentPath={path} onNavigate={setPath} />
      <div className="main-area">
        <header className="topbar">
          <button className="btn btn-sm" style={{padding:'6px'}} onClick={()=>setSidebarOpen(!sidebarOpen)}>
            <Menu size={16}/>
          </button>
          <div style={{fontSize:15,fontWeight:500}}>{TITLES[path]||'CONDOLEX'}</div>
          <div style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:12}}>
            <button className="btn btn-sm" style={{padding:'6px',position:'relative'}}>
              <Bell size={16}/>
              <span style={{position:'absolute',top:4,right:4,width:6,height:6,borderRadius:'50%',background:'var(--rojo)'}}/>
            </button>
            <div style={{display:'flex',alignItems:'center',gap:8}}>
              <div style={{width:28,height:28,borderRadius:'50%',background:'var(--azul)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:600,color:'white'}}>{user.condo}</div>
              <span style={{fontSize:13,color:'var(--g6)'}}>{user.nombre}</span>
            </div>
          </div>
        </header>
        {pages[path] || <Dashboard onNavigate={setPath}/>}
      </div>
    </div>
  )
}

export default function App() {
  return <AppProvider><AppInner/></AppProvider>
}
