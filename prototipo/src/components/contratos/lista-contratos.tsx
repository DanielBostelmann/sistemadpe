"use client"

import Link from "next/link"
import { useMemo } from "react"
import { AlarmClock, ArrowRight, Banknote, CalendarClock, FileSignature, HardHat, Hourglass, TriangleAlert } from "lucide-react"
import { CabecalhoPagina, EstadoVazio, NomeUsuario, Prazo } from "@/components/dpe/comuns"
import { CartaoKpi } from "@/components/dpe/kpi"
import { Entrada } from "@/components/dpe/movimento"
import { cn } from "@/lib/utils"
import { podeAcessar } from "@/lib/dominio/navegacao"
import { HOJE, formatarData, formatarMoeda } from "@/lib/dominio/regras"
import type { Contrato } from "@/lib/dominio/tipos"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import { BarraFisico, SeloVigencia } from "./partes-contrato"
import { SITUACAO_CONTRATO, contratosVisiveis, medicaoAguardandoAprovacao, ncAtiva, ncsDoServidor } from "./modelo"

/**
 * Formato compacto feito à mão: a notação "compact" do Intl muda entre o Node e o navegador
 * e causava diferença de hidratação.
 */
const moedaCompacta = (n: number) => {
  const [valor, sufixo] = n >= 1e6 ? [n / 1e6, "mi"] : n >= 1e3 ? [n / 1e3, "mil"] : [n, ""]
  const texto = (Math.round(valor * 10) / 10).toFixed(1).replace(".", ",").replace(",0", "")
  return `R$ ${texto}${sufixo ? ` ${sufixo}` : ""}`
}

/** Lista de contratos (contrato mínimo D24) com alertas do item 12.2 do workshop. */
export function ListaContratos() {
  const { dados, usuario, sessao } = useArmazem()
  const contratos = useMemo(() => contratosVisiveis(dados, usuario, sessao.perfil), [dados, usuario, sessao.perfil])
  const ids = new Set(contratos.map((c) => c.id))
  const valorTotal = contratos.reduce((s, c) => s + c.valor, 0)
  const aguardando = dados.medicoes.filter((m) => ids.has(m.contratoId) && medicaoAguardandoAprovacao(m))
  const ncsAbertas = ncsDoServidor(dados).filter((n) => n.contratoId && ids.has(n.contratoId) && ncAtiva(n))
  const escopo =
    sessao.perfil === "GCT"
      ? "Contratos em que você é gestor designado."
      : sessao.perfil === "FIS"
        ? "Contratos em que você é fiscal designado."
        : sessao.perfil === "TEC"
          ? "Contratos vinculados aos seus processos."
          : "Todos os contratos acompanhados pela DPE."
  const fonte = "Contratos mínimos cadastrados (D24) · dados fictícios"

  return (
    <div className="space-y-6">
      <CabecalhoPagina
        faixa
        titulo="Contratos e obras"
        descricao={`${escopo} Cadastro mínimo, prazos, medições simplificadas e não conformidades.`}
        trilha={[{ rotulo: "Início", href: "/inicio" }, { rotulo: "Contratos e obras" }]}
      >
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <CartaoKpi
            variante="destaque"
            pergunta="Quantos contratos acompanho?"
            valor={contratos.length}
            icone={FileSignature}
            detalhe={`${contratos.filter((c) => c.situacao === "em_execucao").length} em execução`}
            definicao={{ definicao: "Contratos visíveis para o seu perfil.", formula: "Contagem de contratos no escopo", fonte }}
          />
          <CartaoKpi
            variante="destaque"
            pergunta="Qual o valor contratado?"
            valor={valorTotal}
            formatar={moedaCompacta}
            icone={Banknote}
            detalhe={formatarMoeda(valorTotal)}
            definicao={{ definicao: "Soma do valor dos contratos no escopo.", formula: "Σ valor do contrato", fonte }}
          />
          <CartaoKpi
            variante="destaque"
            pergunta="Quantas medições aguardam aprovação?"
            valor={aguardando.length}
            icone={Hourglass}
            detalhe="Atestadas pelo fiscal, aguardando gestor ou Chefia (D25)"
            definicao={{ definicao: "Medições atestadas e ainda não aprovadas nem devolvidas.", formula: "Medições em análise", fonte }}
          />
          <CartaoKpi
            variante="destaque"
            pergunta="Quantas NC estão abertas?"
            valor={ncsAbertas.length}
            icone={TriangleAlert}
            detalhe={`${ncsAbertas.filter((n) => n.criticidade === "critica").length} crítica(s)`}
            hrefLista={podeAcessar(sessao.perfil, "/nao-conformidades") ? "/nao-conformidades?situacao=ativas" : undefined}
            rotuloLista="não conformidades abertas"
            definicao={{ definicao: "NC não encerradas nem canceladas nos contratos do escopo.", formula: "Contagem de NC ativas", fonte }}
          />
        </div>
      </CabecalhoPagina>

      {contratos.length === 0 ? (
        <EstadoVazio
          icone={HardHat}
          titulo="Nenhum contrato no seu escopo"
          descricao="Você vê aqui os contratos em que foi designado como fiscal ou gestor. A designação é registrada pela DPE com base no ato formal."
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {contratos.map((c, i) => (
            <Entrada key={c.id} indice={i}>
              <CartaoContrato contrato={c} />
            </Entrada>
          ))}
        </div>
      )}
    </div>
  )
}

function CartaoContrato({ contrato: c }: { contrato: Contrato }) {
  const { dados } = useArmazem()
  const { usuarioPorId, processoPorId, rotuloProcesso } = useConsultas()
  const fiscalizacaoAtrasada = c.proximaFiscalizacao < HOJE
  const ncs = ncsDoServidor(dados).filter((n) => n.contratoId === c.id && ncAtiva(n))
  const mesmaPessoa = c.fiscalId === c.gestorId
  return (
    <article className="card-interativo elev-1 flex h-full flex-col gap-4 rounded-xl bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-royal-600 tabular">{c.numero}</p>
          <h2 className="text-lg leading-6 font-semibold text-marinho-900">{c.empresa}</h2>
          <p className="mt-1 text-sm text-grafite-600">{c.objeto}</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-verde-100 px-2.5 py-0.5 text-xs font-semibold text-verde-700">
          <HardHat className="size-3.5" aria-hidden /> {SITUACAO_CONTRATO[c.situacao]}
        </span>
      </div>

      <dl className="grid gap-x-4 gap-y-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs text-grafite-600">Valor</dt>
          <dd className="font-semibold text-grafite-800 tabular">{formatarMoeda(c.valor)}</dd>
        </div>
        <div>
          <dt className="text-xs text-grafite-600">Vigência</dt>
          <dd className="space-y-1">
            <span className="block text-grafite-800 tabular">
              {formatarData(c.vigenciaInicio)} a {formatarData(c.vigenciaFim)}
            </span>
            <SeloVigencia contrato={c} />
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="sr-only">Percentual físico</dt>
          <dd>
            <BarraFisico valor={c.percentualFisico} />
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-xs text-grafite-600">
            <CalendarClock className="size-3.5" aria-hidden /> Próxima fiscalização
          </dt>
          <dd>
            <Prazo data={c.proximaFiscalizacao} />
            {fiscalizacaoAtrasada ? (
              <span className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-vermelho-700">
                <AlarmClock className="size-3" aria-hidden /> Fiscalização atrasada
              </span>
            ) : null}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-xs text-grafite-600">
            <CalendarClock className="size-3.5" aria-hidden /> Próxima medição
          </dt>
          <dd>
            <Prazo data={c.proximaMedicao} />
          </dd>
        </div>
        <div>
          <dt className="text-xs text-grafite-600">Fiscal</dt>
          <dd>
            <NomeUsuario usuario={usuarioPorId(c.fiscalId)} />
          </dd>
        </div>
        <div>
          <dt className="text-xs text-grafite-600">Gestor</dt>
          <dd>
            <NomeUsuario usuario={usuarioPorId(c.gestorId)} />
          </dd>
        </div>
      </dl>

      {mesmaPessoa ? (
        <p className="rounded-lg bg-ouro-100 px-3 py-2 text-xs text-grafite-800">
          Fiscal e gestor são a mesma pessoa: a aprovação das medições passa à Chefia/Subchefia (D25, item 5).
        </p>
      ) : null}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-prata-100 pt-3 text-sm">
        <span className={cn("inline-flex items-center gap-1", ncs.length ? "font-semibold text-ouro-700" : "text-grafite-600")}>
          <TriangleAlert className="size-4" aria-hidden />
          {ncs.length} NC aberta{ncs.length === 1 ? "" : "s"} · {rotuloProcesso(processoPorId(c.processoId))}
        </span>
        <Link
          href={`/contratos/${c.id}`}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 font-semibold text-royal-600 underline-offset-4 hover:underline"
        >
          Abrir contrato<span className="sr-only"> {c.numero}</span> <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </article>
  )
}

