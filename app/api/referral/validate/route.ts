import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(req: NextRequest) {
  try {
    const { code } = await req.json()
    if (!code || typeof code !== "string") {
      return NextResponse.json({ valid: false, error: "Код оруулна уу" }, { status: 400 })
    }

    const normalized = code.trim().toUpperCase()
    const referrer = await prisma.user.findFirst({
      where: { referralCode: normalized },
      select: { name: true },
    })

    if (!referrer) {
      return NextResponse.json({ valid: false, error: "Код олдсонгүй" })
    }

    return NextResponse.json({ valid: true, referrerName: referrer.name || "Хэрэглэгч" })
  } catch {
    return NextResponse.json({ valid: false, error: "Серверийн алдаа" }, { status: 500 })
  }
}
