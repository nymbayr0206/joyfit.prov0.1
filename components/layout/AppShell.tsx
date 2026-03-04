"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"

const navItems = [
  { href: "/", label: "Нүүр", icon: "home" },
  { href: "/plan", label: "Журнал", icon: "plan" },
  { href: "/journal", label: "Тэмдэглэл", icon: "journal" },
  { href: "/progress", label: "Ахиц", icon: "progress" },
  { href: "/wallet", label: "Wallet", icon: "wallet" },
  { href: "/settings", label: "Тохиргоо", icon: "settings" },
]

const adminIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 15v2m-6 4h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2zm10-10V7a4 4 0 0 0-8 0v4h8z"/>
  </svg>
)

const icons: Record<string, JSX.Element> = {
  home: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  plan: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  journal: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
  progress: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  wallet: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>,
  settings: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
}

export function AppShell({ children, isAdmin, hasOrg }: { children: React.ReactNode; isAdmin?: boolean; hasOrg?: boolean }) {
  const pathname = usePathname()

  return (
    <div className="app-shell">
      <nav className="sidebar">
        <Link href="/" style={{ textDecoration: "none" }}>
          <div className="sidebar-logo">
          <svg viewBox="0 0 40 40" fill="none" width={24} height={24}>
            <circle cx="20" cy="8" r="4" fill="white"/>
            <path d="M14 10 Q10 12 12 20 Q14 28 20 30 Q26 28 28 20 Q30 12 26 10" stroke="white" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
            <path d="M16 10 Q20 6 24 10" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round"/>
          </svg>
          </div>
        </Link>

        {navItems.filter(n => n.href !== "/settings").map(item => {
          const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
          return (
            <Link key={item.href} href={item.href} className={`nav-item ${isActive ? "active" : ""}`}>
              {icons[item.icon]}
              <span className="nav-label">{item.label}</span>
            </Link>
          )
        })}

        <div className="sidebar-spacer" />

        {hasOrg && (
          <Link href="/org/dashboard" className={`nav-item ${pathname.startsWith("/org") ? "active" : ""}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><path d="M9 9v.01"/><path d="M9 12v.01"/><path d="M9 15v.01"/><path d="M9 18v.01"/></svg>
            <span className="nav-label">Байгууллага</span>
          </Link>
        )}

        {isAdmin && (
          <Link href="/admin" className={`nav-item ${pathname.startsWith("/admin") ? "active" : ""}`}>
            {adminIcon}
            <span className="nav-label">Admin</span>
          </Link>
        )}

        <Link href="/settings" className={`nav-item ${pathname === "/settings" ? "active" : ""}`}>
          {icons.settings}
          <span className="nav-label">Тохиргоо</span>
        </Link>
      </nav>

      <main className="main">
        <div className="main-inner">
          {children}
        </div>
      </main>

      <nav className="bottom-nav">
        <div className="bottom-nav-inner">
          {navItems.filter(n => n.href !== "/settings").map(item => {
            const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
            return (
              <Link key={item.href} href={item.href} className={`bottom-nav-item ${isActive ? "active" : ""}`}>
                {icons[item.icon]}
                <span>{item.label}</span>
              </Link>
            )
          })}
          {isAdmin && (
            <Link href="/admin" className={`bottom-nav-item ${pathname.startsWith("/admin") ? "active" : ""}`}>
              {adminIcon}
              <span>Admin</span>
            </Link>
          )}
        </div>
      </nav>
    </div>
  )
}
