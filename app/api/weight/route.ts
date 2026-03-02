import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { writeFile, mkdir } from "fs/promises"
import path from "path"

export async function GET(req: NextRequest) {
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
    const formData = await req.formData()
    const weight = parseFloat(formData.get("weight") as string)
    const photo = formData.get("photo") as File | null

    if (isNaN(weight) || weight < 30 || weight > 200) {
      return NextResponse.json({ error: "Invalid weight" }, { status: 400 })
    }

    let photoUrl: string | undefined

    if (photo) {
      const uploadDir = path.join(process.cwd(), "public", "uploads", "weight")
      await mkdir(uploadDir, { recursive: true })
      const bytes = await photo.arrayBuffer()
      const buffer = Buffer.from(bytes)
      const filename = `${session.user.id}-${Date.now()}${path.extname(photo.name)}`
      await writeFile(path.join(uploadDir, filename), buffer)
      photoUrl = `/uploads/weight/${filename}`
    }

    const log = await prisma.weightLog.create({
      data: { userId: session.user.id, weight, photoUrl, status: "PENDING" },
    })

    return NextResponse.json(log, { status: 201 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}