import type { Metadata } from "next"

import "./globals.css"

export const metadata: Metadata = {
  title: "OpenCode Config Switcher",
  description: "Local profile manager for full OpenCode JSONC configurations",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  )
}
