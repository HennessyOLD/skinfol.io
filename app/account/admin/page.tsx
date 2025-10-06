// app/admin/page.tsx
"use client"

import dynamic from "next/dynamic"

const AdminPage = dynamic(() => import("@/components/Page/AdminPage"), { ssr: false })

export default function Page() {
  return <AdminPage />
}
