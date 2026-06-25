import React from 'react'
import { useSelector } from 'react-redux'
import Header from './Header'
import Sidebar from './Sidebar'
import SupportTickets from './SupportCenter'

const Layout = ({ children }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth)
  const { sidebarOpen } = useSelector((state) => state.ui)

  if (!isAuthenticated) {
    return <div className="min-h-screen bg-gray-50 dark:bg-gray-900">{children}</div>
  }

  const type = user?.type || "";
  const userType = user?.userType || "";

  const isAdmin = userType === "ADMIN"

  const isTransporter = type === "Transporter";
  const isIndustry = type === "Industry";

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar
        isAdmin={isAdmin}
        isTransporter={isTransporter}
        isIndustry={isIndustry}
      />
      <div className={`flex-1 flex flex-col overflow-hidden ${!sidebarOpen ? 'lg:ml-0' : ''}`}>
        <Header />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
        <SupportTickets />
      </div>
    </div>
  )
}

export default Layout