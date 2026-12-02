import type { ReactNode } from "react"
import { Moldura } from "@/components/shell/moldura"

export default function LayoutApp({ children }: { children: ReactNode }) {
  return <Moldura>{children}</Moldura>
}
