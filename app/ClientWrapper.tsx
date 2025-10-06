"use client"

import { ReactNode } from "react"
import { RoleProvider } from "@/context/RoleContext"
import { Toaster } from "sonner"
import Tooltip from "@/components/ui/Tooltip"
import { SWRConfig } from "swr"

export default function ClientWrapper({ children }: { children: ReactNode }) {
  return (
    <SWRConfig value={{ provider: () => new Map() }}>
      <RoleProvider>
        {children}
        <Toaster />
        <div className="fixed bottom-0 right-0 pr-4 pb-4 sm:pr-12 sm:pb-12 md:pr-20 md:pb-20 lg:pr-28 lg:pb-28 z-[9999]">
          <Tooltip />
        </div>
      </RoleProvider>
    </SWRConfig>
  )
}
