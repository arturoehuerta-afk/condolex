import { useApp } from '../context/AppContext'
import { Home, MessageSquare, Vote, AlertCircle, FileText, DollarSign, Settings, Shield, X } from 'lucide-react'

const NAV = [
  { section: 'Principal' },
  { path: '/dashboard', label: 'Panel general', icon: Home },
  { section: 'Comunidad' },
  { path: '/foro', label: 'Foro abierto', icon: MessageSquare, badge: 3, badgeColor: '#D6E4F0', badgeText: '#1F4E79' },
  { path: '/deliberacion', label: 'Deliberación', icon: Shield, badge: 1, badgeColor: '#FAEEDA', badgeText: '#854F0B' },
  { path: '/votacion', label: 'Votación activa', icon: Vote, badge: 1, badgeColor: '#EAF3DE', badgeText: '#3B6D11' },
  { section: 'Gestión' },
  { path: '/quejas', label: 'Quejas', icon: AlertCircle, badge: 2, badgeColor: '#FCEBEB', badgeText: '#A32D2D' },
  { path: '/actas', label: 'Actas y acuerdos', icon: FileText },
  { path: '/cuotas', label: 'Cuotas', icon: DollarSign },
  { section: 'Admin', adminOnly: true },
  { path: '/admin', label: 'Administrador', icon: Settings, adminOnly: true },
  { section: 'Mi cuenta' },
  { path: '/registro-identidad', label: 'Mi firma electrónica', icon: Shield },
]

const avatarColor = (rol) => rol === 'admin' ? '#3B6D11' : '#1F4E79'

export default function Sidebar({ currentPath, onNavigate }) {
  const { user, logout, sidebarOpen, setSidebarOpen } = useApp()

  return (
    <>
      {sidebarOpen && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.3)',zIndex:99}} onClick={()=>setSidebarOpen(false)} />
      )}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-text">CONDOLEX</div>
          <div className="sidebar-logo-sub">Residencial Las Palmas</div>
        </div>

        {user && (
          <div className="sidebar-user">
            <div className="s-av" style={{background: avatarColor(user.rol)}}>
              {user.condo}
            </div>
            <div>
              <div className="s-name">{user.nombre || `Cond. ${user.condo}`}</div>
              <div className="s-role">{user.casa} · {user.indiviso}% indiviso</div>
            </div>
          </div>
        )}

        <nav className="sidebar-nav">
          {NAV.map((item, i) => {
            if (item.adminOnly && user?.rol !== 'admin') return null
            if (item.section) return <div key={i} className="nav-sec">{item.section}</div>
            const Icon = item.icon
            return (
              <button
                key={item.path}
                className={`nav-item ${currentPath === item.path ? 'active' : ''}`}
                onClick={() => { onNavigate(item.path); setSidebarOpen(false) }}
              >
                <Icon />
                {item.label}
                {item.badge && (
                  <span className="nav-badge" style={{background:item.badgeColor, color:item.badgeText}}>
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="anon-pill" style={{marginBottom:8}}>
            <div className="anon-dot" />
            <span>Firma activa · NOM-151</span>
          </div>
          {user && (
            <button className="btn btn-sm w-full" onClick={logout} style={{justifyContent:'center'}}>
              Cerrar sesión
            </button>
          )}
        </div>
      </aside>
    </>
  )
}
