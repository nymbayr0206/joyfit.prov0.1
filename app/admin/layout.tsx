import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { AdminSidebar } from "./AdminSidebar"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  if (!session) redirect("/login")
  const role = (session.user as { role?: string })?.role
  if (role !== "ADMIN") redirect("/")

  return (
    <div className="app-shell">
      <AdminSidebar />
      <main className="main">{children}</main>
    </div>
  )
}
