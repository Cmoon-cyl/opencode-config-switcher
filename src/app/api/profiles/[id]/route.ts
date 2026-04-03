import { NextRequest, NextResponse } from "next/server"

import { deleteProfile, getProfile, updateProfile } from "@/lib/config/service"

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return NextResponse.json(await getProfile(id))
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const text = await request.text()
  if (!text.trim()) {
    return new NextResponse("Missing profile payload", { status: 400 })
  }

  const body = JSON.parse(text)
  return NextResponse.json(await updateProfile(id, body))
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await deleteProfile(id)
  return NextResponse.json({ ok: true })
}
