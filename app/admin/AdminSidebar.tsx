"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"

const adminNav = [
  { href: "/admin/payments", label: "💳 Төлбөрийн хүсэлт" },
  { href: "/admin/subscriptions", label: "📅 Хэрэглэгчийн хугацаа" },
  { href: "/admin/cashback", label: "💰 Cashback хүсэлт" },
  { href: "/admin/leaderboard", label: "🏆 Leaderboard" },
  { href: "/admin/weight-logs", label: "⚖️ Жин баталгаажуулалт" },
  { href: "/admin/organizations", label: "🏢 Байгууллагууд" },
]

export function AdminSidebar() {
  const pathname = usePathname()
  return (
    <nav className="sidebar">
      <Link href="/admin" style={{ textDecoration: "none" }}>
        <div className="sidebar-logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" width={24} height={24}>
            <path d="M12 15v2m-6 4h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2zm10-10V7a4 4 0 0 0-8 0v4h8z"/>
          </svg>
        </div>
      </Link>
      {adminNav.map(item => {
        const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
        return (
          <Link key={item.href} href={item.href} className={`nav-item ${isActive ? "active" : ""}`}>
            <span style={{ width: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>•</span>
            <span className="nav-label">{item.label}</span>
          </Link>
        )
      })}
      <div className="sidebar-spacer" />
      <Link href="/" className="nav-item">
        <span className="nav-label">← Апп руу</span>
      </Link>
    </nav>
  )
}
