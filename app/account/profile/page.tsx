"use client"

import dynamic from "next/dynamic"

const ProfilePage = dynamic(() => import("@/components/Page/ProfilePage"), { ssr: false })

export default function Page() {
  return <ProfilePage />
}
