import type { Metadata } from "next"
import { PortalContratada } from "@/components/contratos/portal-contratada"

export const metadata: Metadata = { title: "Portal da contratada" }

export default function PaginaPortal() {
  return <PortalContratada />
}
