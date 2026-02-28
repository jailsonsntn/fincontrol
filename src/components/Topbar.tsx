import { useState, useEffect } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  ArrowLeftRight,
  Tag,
  BarChart2,
  TrendingUp,
  CreditCard,
  LogOut,
  User,
  Menu,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const links = [
  { to: '/dashboard',    label: 'Dashboard',  icon: LayoutDashboard },
  { to: '/transactions', label: 'Transações', icon: ArrowLeftRight },
  { to: '/cards',        label: 'Cartões',    icon: CreditCard },
  { to: '/categories',   label: 'Categorias', icon: Tag },
  { to: '/reports',      label: 'Relatórios', icon: BarChart2 },
]

export default function Topbar() {
  const { user, signOut } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const displayName = user?.user_metadata?.full_name ?? user?.email?.split('@')[0] ?? 'Usuário'

  // Fecha menu ao navegar
  useEffect(() => { setMobileOpen(false) }, [location.pathname])

  // Bloqueia scroll do body quando drawer está aberto
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  return (
    <>
      <header className="topbar">
        {/* Logo */}
        <Link to="/dashboard" className="topbar-logo" style={{ textDecoration: 'none' }}>
          <div className="topbar-logo-icon">
            <TrendingUp size={16} color="#fff" />
          </div>
          <span>FinControl</span>
        </Link>

        <div className="topbar-divider topbar-divider-desktop" />

        {/* Nav desktop */}
        <nav className="topbar-nav" aria-label="Navegação principal">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Right – desktop */}
        <div className="topbar-right topbar-right-desktop">
          <Link to="/profile" className="topbar-user topbar-user-link" title="Meu Perfil">
            <User size={14} />
            <span>{displayName}</span>
          </Link>
          <button className="btn-icon topbar-logout" onClick={signOut} title="Sair">
            <LogOut size={16} />
          </button>
        </div>

        {/* Hamburger – mobile */}
        <button
          className="topbar-hamburger"
          onClick={() => setMobileOpen(o => !o)}
          aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {/* Overlay escuro mobile */}
      <div
        className={`mobile-overlay${mobileOpen ? ' open' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      {/* Drawer lateral mobile */}
      <nav className={`mobile-drawer${mobileOpen ? ' open' : ''}`} aria-label="Menu mobile">
        <div className="mobile-drawer-header">
          <div className="topbar-logo" style={{ pointerEvents: 'none' }}>
            <div className="topbar-logo-icon">
              <TrendingUp size={16} color="#fff" />
            </div>
            <span>FinControl</span>
          </div>
          <div className="mobile-drawer-user">
            <User size={13} />
            <span>{displayName}</span>
          </div>
        </div>

        <div className="mobile-drawer-links">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `mobile-nav-link${isActive ? ' active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>

        <div className="mobile-drawer-footer">
          <NavLink to="/profile" className={({ isActive }) => `mobile-nav-link${isActive ? ' active' : ''}`}>
            <User size={18} />
            <span>Meu Perfil</span>
          </NavLink>
          <button className="mobile-nav-link mobile-logout" onClick={() => { signOut(); setMobileOpen(false) }}>
            <LogOut size={18} />
            <span>Sair</span>
          </button>
        </div>
      </nav>
    </>
  )
}
