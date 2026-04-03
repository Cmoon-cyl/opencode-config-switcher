import { NextRequest, NextResponse } from "next/server"

import { importUploadedProfile } from "@/lib/config/service"

export async function POST(request: NextRequest) {
  const formData = await request.formData()
  const file = formData.get("file")
  const name = String(formData.get("name") || "Uploaded Profile")
  const note = String(formData.get("note") || "Uploaded from file")

  if (!(file instanceof File)) {
    return new NextResponse("Missing file", { status: 400 })
  }

  const content = await file.text()
  return NextResponse.json(await importUploadedProfile(name, note, content))
}
