import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ArrowLeftRight,
  Tag,
  BarChart2,
  TrendingUp,
  CreditCard,
  LogOut,
  User,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transações', icon: ArrowLeftRight },
  { to: '/cards', label: 'Cartões', icon: CreditCard },
  { to: '/categories', label: 'Categorias', icon: Tag },
  { to: '/reports', label: 'Relatórios', icon: BarChart2 },
]

export default function Topbar() {
  const { user, signOut } = useAuth()
  const displayName = user?.user_metadata?.full_name ?? user?.email?.split('@')[0] ?? 'Usuário'

  return (
    <header className="topbar">
      {/* Logo */}
      <a href="/dashboard" className="topbar-logo" style={{ textDecoration: 'none' }}>
        <div className="topbar-logo-icon">
          <TrendingUp size={16} color="#fff" />
        </div>
        <span>FinControl</span>
      </a>

      <div className="topbar-divider" />

      {/* Nav links */}
      <nav className="topbar-nav">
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

      {/* Right side */}
      <div className="topbar-right">
        <div className="topbar-user">
          <User size={14} />
          <span>{displayName}</span>
        </div>
        <button className="btn-icon topbar-logout" onClick={signOut} title="Sair">
          <LogOut size={16} />
        </button>
      </div>
    </header>
  )
}
