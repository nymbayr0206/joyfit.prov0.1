import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  try {
    const { code } = await req.json()
    if (!code) return NextResponse.json({ valid: false, error: "Код оруулна уу" })

    const org = await prisma.organization.findUnique({
      where: { code: code.toUpperCase().trim() },
    })

    if (!org || !org.isActive) {
      return NextResponse.json({ valid: false, error: "Байгууллагын код олдсонгүй" })
    }

    return NextResponse.json({ valid: true, name: org.name })
  } catch (error) {
    console.error("Org validate error:", error)
    return NextResponse.json({ valid: false, error: "Серверийн алдаа" }, { status: 500 })
  }
}
