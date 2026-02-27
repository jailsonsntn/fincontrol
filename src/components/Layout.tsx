import React from 'react'
import Topbar from './Topbar'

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
    </div>
  )
}
