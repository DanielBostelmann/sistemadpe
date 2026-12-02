"use client"

import { useArmazem } from "@/lib/estado/armazem"
import { PainelChefia } from "./painel-chefia"
import { PainelAdministrador, PainelCpof, PainelDemandante, PainelExterno, PainelTrabalho } from "./paineis-perfil"

/** Visão inicial por perfil (PRD 4.2). */
export function Inicio() {
  const { sessao } = useArmazem()
  switch (sessao.perfil) {
    case "CHE":
    case "SUB":
      return <PainelChefia />
    case "TEC":
    case "FIS":
    case "GCT":
    case "AUX":
      return <PainelTrabalho />
    case "DEM":
      return <PainelDemandante />
    case "CPO":
      return <PainelCpof />
    case "ADM":
      return <PainelAdministrador />
    default:
      return <PainelExterno />
  }
}
