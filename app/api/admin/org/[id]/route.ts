import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const role = (session.user as { role?: string })?.role
    if (role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const { id } = await params
    const org = await prisma.organization.findUnique({
      where: { id },
      include: {
        users: { select: { id: true, name: true, phone: true, createdAt: true } },
        _count: { select: { users: true } },
      },
    })
    if (!org) return NextResponse.json({ error: "Олдсонгүй" }, { status: 404 })

    return NextResponse.json({
      ...org,
      memberCount: org._count.users,
    })
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const role = (session.user as { role?: string })?.role
    if (role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const { id } = await params
    const body = await req.json()
    const allowed = ["name", "contactName", "contactEmail", "contactPhone", "isActive"]
    const update: Record<string, unknown> = {}
    for (const k of allowed) {
      if (body[k] !== undefined) update[k] = body[k]
    }

    const org = await prisma.organization.update({ where: { id }, data: update })
    return NextResponse.json(org)
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Серверийн алдаа" }, { status: 500 })
  }
}
