import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ArrowLeftRight,
  CreditCard,
  Tag,
  BarChart2,
} from 'lucide-react'
import Topbar from './Topbar'

const bottomLinks = [
  { to: '/dashboard',    label: 'Início',      icon: LayoutDashboard },
  { to: '/transactions', label: 'Transações',  icon: ArrowLeftRight },
  { to: '/cards',        label: 'Cartões',     icon: CreditCard },
  { to: '/categories',   label: 'Categorias',  icon: Tag },
  { to: '/reports',      label: 'Relatórios',  icon: BarChart2 },
]

interface LayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="app-layout">
      <Topbar />
      <main className="main-content">
        <div className="page-body">
          {children}
        </div>
      </main>

      {/* Bottom navigation – aparece somente no mobile via CSS */}
      <nav className="bottom-nav" aria-label="Navegação inferior">
        <div className="bottom-nav-inner">
          {bottomLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `bottom-nav-item${isActive ? ' active' : ''}`}
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}

