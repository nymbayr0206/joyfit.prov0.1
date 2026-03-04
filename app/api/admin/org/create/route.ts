import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const role = (session.user as { role?: string })?.role
    if (role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const body = await req.json()
    const { name, code, contactName, contactEmail, contactPhone } = body

    if (!name || !code || !contactName || !contactEmail || !contactPhone) {
      return NextResponse.json({ error: "Бүх талбарыг бөглөнө үү" }, { status: 400 })
    }

    const normalized = code.trim().toUpperCase()
    const existing = await prisma.organization.findUnique({ where: { code: normalized } })
    if (existing) {
      return NextResponse.json({ error: "Энэ код аль хэдийн бүртгэлтэй" }, { status: 409 })
    }

    const org = await prisma.organization.create({
      data: {
        name: name.trim(),
        code: normalized,
        contactName: contactName.trim(),
        contactEmail: contactEmail.trim(),
        contactPhone: contactPhone.trim(),
      },
    })

    return NextResponse.json(org, { status: 201 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Серверийн алдаа" }, { status: 500 })
  }
}
