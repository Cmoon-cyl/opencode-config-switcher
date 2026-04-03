import { NextRequest, NextResponse } from "next/server"

import { deleteProfile, getProfile, updateProfile } from "@/lib/config/service"

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return NextResponse.json(await getProfile(id))
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await request.json()
  return NextResponse.json(await updateProfile(id, body))
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await deleteProfile(id)
  return NextResponse.json({ ok: true })
}
