import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { writeFile, mkdir } from "fs/promises"
import path from "path"

export async function GET() {
  try {
    const session = await requireAuth()
    const logs = await prisma.weightLog.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    })
    return NextResponse.json(logs)
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const contentType = req.headers.get("content-type") || ""

    let weight: number
    let photoUrl: string | undefined
    let isWeeklyCheck = false

    if (contentType.includes("application/json")) {
      const body = await req.json()
      weight = parseFloat(body.weight)
      isWeeklyCheck = body.isWeeklyCheck === true
    } else {
      const formData = await req.formData()
      weight = parseFloat(formData.get("weight") as string)
      isWeeklyCheck = formData.get("isWeeklyCheck") === "true"
      const photo = formData.get("photo") as File | null

      if (photo && photo.size > 0) {
        const uploadDir = path.join(process.cwd(), "public", "uploads", "weight")
        await mkdir(uploadDir, { recursive: true })
        const bytes = await photo.arrayBuffer()
        const buffer = Buffer.from(bytes)
        const filename = `${session.user.id}-${Date.now()}${path.extname(photo.name)}`
        await writeFile(path.join(uploadDir, filename), buffer)
        photoUrl = `/uploads/weight/${filename}`
      }
    }

    if (isNaN(weight) || weight < 30 || weight > 300) {
      return NextResponse.json({ error: "Жин 30-300 кг хооронд байх ёстой" }, { status: 400 })
    }

    if (isWeeklyCheck) {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { createdAt: true },
      })

      // RULE 1: 5-day waiting period after registration
      if (user) {
        const daysSinceReg = Math.floor(
          (Date.now() - new Date(user.createdAt).getTime()) / 86_400_000
        )
        if (daysSinceReg < 5) {
          return NextResponse.json({
            error: `Та бүртгүүлснээс 5 хоногийн дараа илгээх боломжтой. ${5 - daysSinceReg} хоног үлдлээ`,
          }, { status: 400 })
        }
      }

      // RULE 2: 1 weekly check per 7 days
      const sevenDaysAgo = new Date(Date.now() - 7 * 86_400_000)
      const lastWeeklyCheck = await prisma.weightLog.findFirst({
        where: {
          userId: session.user.id,
          isWeeklyCheck: true,
          createdAt: { gte: sevenDaysAgo },
        },
        orderBy: { createdAt: "desc" },
      })

      if (lastWeeklyCheck) {
        const nextAllowed = new Date(lastWeeklyCheck.createdAt.getTime() + 7 * 86_400_000)
        return NextResponse.json({
          error: `Та энэ 7 хоногт аль хэдийн илгээсэн. Дараагийн илгээлт: ${nextAllowed.toLocaleDateString("mn-MN")}`,
          nextAllowedDate: nextAllowed.toISOString(),
        }, { status: 400 })
      }

      // RULE 3: Photo required for weekly check
      if (!photoUrl) {
        return NextResponse.json({ error: "Зураг заавал хавсаргана уу" }, { status: 400 })
      }
    }

    const log = await prisma.weightLog.create({
      data: {
        userId: session.user.id,
        weight,
        photoUrl,
        isWeeklyCheck,
        status: isWeeklyCheck ? "PENDING" : "APPROVED",
        approvedAt: isWeeklyCheck ? undefined : new Date(),
      },
    })

    // For daily (non-weekly) logs, also update user's currentWeight
    if (!isWeeklyCheck) {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { currentWeight: weight },
      })
    }

    return NextResponse.json(log, { status: 201 })
  } catch (err) {
    console.error("Weight submit error:", err)
    return NextResponse.json({ error: "Серверийн алдаа" }, { status: 500 })
  }
}
