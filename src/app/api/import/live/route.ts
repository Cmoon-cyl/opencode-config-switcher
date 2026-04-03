import { NextRequest, NextResponse } from "next/server"

import { importLiveProfile } from "@/lib/config/service"

export async function POST(request: NextRequest) {
  const body = await request.json()
  return NextResponse.json(await importLiveProfile(body.name, body.note))
}
