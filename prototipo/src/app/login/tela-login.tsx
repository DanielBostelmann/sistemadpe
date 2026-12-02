"use client"

import { useRouter } from "next/navigation"
import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  CircleX,
  Eye,
  EyeOff,
  FlaskConical,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Smartphone,
  TriangleAlert,
  WifiOff,
} from "lucide-react"
import { toast } from "sonner"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Aviso } from "@/components/dpe/comuns"
import { Entrada } from "@/components/dpe/movimento"
import { GRUPOS_PERFIL, INFO_PERFIS } from "@/components/admin/perfis-info"
import { USUARIO_PADRAO_POR_PERFIL } from "@/lib/dados/semente"
import { PERFIS, type Perfil, type RegistroAuditoria } from "@/lib/dominio/tipos"
import { agoraIso, novoId, useArmazem } from "@/lib/estado/armazem"
import { cn } from "@/lib/utils"
import { CodigoSeisDigitos } from "./codigo-seis-digitos"
import { PainelInstitucional } from "./painel-institucional"

/** Senha única das contas fictícias, só para testar o formulário no protótipo. */
const SENHA_DEMONSTRACAO = "demonstracao-dpe"
/** Parâmetros D32 / 07 VAL-07 (editáveis em Administração › Parâmetros). */
const MAX_TENTATIVAS = 5
const MINUTOS_BLOQUEIO = 15
/** Amostra fictícia de senhas vazadas para simular a verificação RF-004C. */
const SENHAS_VAZADAS = ["123456789012", "senha1234567", "qwertyuiop12", "pmro12345678", "abcdefghijkl", "rondonia2026"]

type Etapa = "entrar" | "segundo_fator" | "recuperar" | "link_enviado" | "nova_senha" | "link_invalido" | "senha_salva"

const TITULOS: Record<Etapa, string> = {
  entrar: "Entrar",
  segundo_fator: "Verificação em duas etapas",
  recuperar: "Recuperar senha",
  link_enviado: "Link enviado",
  nova_senha: "Nova senha",
  link_invalido: "Link inválido ou expirado",
  senha_salva: "Senha alterada",
}

const esquemaLogin = z.object({
  email: z.string().trim().min(1, "Informe o e-mail.").email("Digite um e-mail válido, como nome@pm.ro.gov.br."),
  senha: z.string().min(1, "Informe a senha."),
})

function CampoErro({ id, mensagem }: { id: string; mensagem?: string }) {
  if (!mensagem) return null
  return (
    <p id={id} className="flex items-center gap-1.5 text-sm font-medium text-vermelho-700">
      <CircleX className="size-4 shrink-0" aria-hidden />
      {mensagem}
    </p>
  )
}

function useAuditoriaComo() {
  const { atualizar } = useArmazem()
  return (registro: Omit<RegistroAuditoria, "id" | "data">) =>
    atualizar((d) => ({
      ...d,
      auditoria: [{ ...registro, id: novoId("a"), data: agoraIso() }, ...d.auditoria],
    }))
}

// ------------------------------------------------------------------ Cartão de acesso

function CartaoAcesso() {
  const { dados, trocarPerfil, preferencias } = useArmazem()
  const auditar = useAuditoriaComo()
  const router = useRouter()
  const ids = useId()
  const [etapa, setEtapa] = useState<Etapa>("entrar")
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [erros, setErros] = useState<{ email?: string; senha?: string; geral?: string }>({})
  const [tentativas, setTentativas] = useState(0)
  const [bloqueado, setBloqueado] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [codigo, setCodigo] = useState("")
  const [erroCodigo, setErroCodigo] = useState<string>()
  const [codigoAceito, setCodigoAceito] = useState(false)
  const [emailRecuperacao, setEmailRecuperacao] = useState("")
  const [erroRecuperacao, setErroRecuperacao] = useState<string>()
  const [novaSenha, setNovaSenha] = useState("")
  const [confirmacao, setConfirmacao] = useState("")
  const [tentouSalvar, setTentouSalvar] = useState(false)
  const offline = preferencias.offlineSimulado

  useEffect(() => {
    document.title = `${TITULOS[etapa]} · DPE · PMRO`
  }, [etapa])

  const irPara = (e: Etapa) => {
    setEtapa(e)
    setErros({})
    setErroCodigo(undefined)
  }

  const aoEntrar = (e: FormEvent) => {
    e.preventDefault()
    if (bloqueado || enviando || offline) return
    const r = esquemaLogin.safeParse({ email, senha })
    if (!r.success) {
      const campos = z.flattenError(r.error).fieldErrors
      setErros({ email: campos.email?.[0], senha: campos.senha?.[0] })
      return
    }
    setErros({})
    setEnviando(true)
    // Simula a ida ao servidor, com o botão bloqueado contra duplo envio.
    window.setTimeout(() => {
      setEnviando(false)
      const usuario = dados.usuarios.find((u) => u.email.toLowerCase() === r.data.email.toLowerCase())
      if (!usuario || r.data.senha !== SENHA_DEMONSTRACAO) {
        const n = tentativas + 1
        setTentativas(n)
        auditar({
          usuarioId: usuario?.id ?? "nao-identificado",
          acao: "login.falha",
          objeto: "Sessão",
          detalhe: `Tentativa inválida ${n} de ${MAX_TENTATIVAS}`,
          resultado: "negado",
        })
        if (n >= MAX_TENTATIVAS) {
          setBloqueado(true)
          auditar({
            usuarioId: usuario?.id ?? "nao-identificado",
            acao: "login.bloqueio",
            objeto: "Sessão",
            detalhe: `Bloqueio temporário de ${MINUTOS_BLOQUEIO} min após ${MAX_TENTATIVAS} tentativas (D32)`,
            resultado: "negado",
          })
        } else {
          setErros({ geral: "E-mail ou senha incorretos. Confira e tente de novo." })
        }
        return
      }
      const perfil = usuario.perfis[0]
      auditar({ usuarioId: usuario.id, acao: "login", objeto: "Sessão", detalhe: "Login por e-mail e senha (ambiente de demonstração, sem segundo fator)", resultado: "permitido" })
      // trocarPerfil autentica com o usuário digitado (entrar() usaria o usuário padrão do perfil).
      trocarPerfil(perfil, usuario.id)
      toast.success(`Bem-vindo(a), ${usuario.posto} ${usuario.nome}`)
      router.push("/inicio")
    }, 450)
  }

  const requisitos = [
    { ok: novaSenha.length >= 12, texto: "Pelo menos 12 caracteres" },
    { ok: novaSenha.length > 0 && !SENHAS_VAZADAS.includes(novaSenha.toLowerCase()), texto: "Não aparece em vazamentos conhecidos" },
    { ok: novaSenha.length > 0 && novaSenha === confirmacao, texto: "Confirmação igual à nova senha" },
  ]
  const vazada = SENHAS_VAZADAS.includes(novaSenha.toLowerCase())

  let corpo: ReactNode
  if (etapa === "entrar") {
    const descricoes = (campo: "email" | "senha") =>
      [erros[campo] ? `${ids}-${campo}-erro` : null, campo === "senha" ? `${ids}-senha-ajuda` : null].filter(Boolean).join(" ") ||
      undefined
    corpo = (
      <form onSubmit={aoEntrar} noValidate className="space-y-5">
        {offline ? (
          <Aviso tom="alerta" icone={WifiOff} titulo="Sem conexão">
            Conecte-se para entrar. O fiscal com vistoria preparada abre a tela de campo pelo aplicativo instalado.
          </Aviso>
        ) : null}
        {bloqueado ? (
          <div role="alert" className="space-y-3 rounded-lg border-l-4 border-vermelho-700 bg-vermelho-100 p-3.5 text-sm text-grafite-800">
            <p className="flex items-start gap-2 font-semibold">
              <LockKeyhole className="mt-0.5 size-4 shrink-0 text-vermelho-700" aria-hidden />
              Por segurança, o acesso foi bloqueado temporariamente após várias tentativas.
            </p>
            <p>Tente de novo em {MINUTOS_BLOQUEIO} minutos ou use “Esqueci minha senha”.</p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setBloqueado(false)
                setTentativas(0)
                setErros({})
              }}
            >
              <FlaskConical aria-hidden /> Simular fim do bloqueio
            </Button>
          </div>
        ) : erros.geral ? (
          <div role="alert" className="flex items-start gap-2 rounded-lg border-l-4 border-vermelho-700 bg-vermelho-100 p-3 text-sm text-grafite-800">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-vermelho-700" aria-hidden />
            {erros.geral}
          </div>
        ) : erros.email && erros.senha ? (
          <p role="alert" className="text-sm font-medium text-vermelho-700">
            Corrija os 2 campos indicados abaixo.
          </p>
        ) : null}

        <div className="space-y-1.5">
          <Label htmlFor={`${ids}-email`}>E-mail</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-grafite-600" aria-hidden />
            <Input
              id={`${ids}-email`}
              type="email"
              autoComplete="username"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={bloqueado || enviando}
              aria-invalid={erros.email ? true : undefined}
              aria-describedby={descricoes("email")}
              className={cn("h-11 pl-9", erros.email && "border-vermelho-700")}
              placeholder="nome@exemplo.invalid"
            />
          </div>
          <CampoErro id={`${ids}-email-erro`} mensagem={erros.email} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${ids}-senha`}>Senha</Label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-grafite-600" aria-hidden />
            <Input
              id={`${ids}-senha`}
              type={mostrarSenha ? "text" : "password"}
              autoComplete="current-password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              disabled={bloqueado || enviando}
              aria-invalid={erros.senha ? true : undefined}
              aria-describedby={descricoes("senha")}
              className={cn("h-11 pr-24 pl-9", erros.senha && "border-vermelho-700")}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute top-1/2 right-1.5 -translate-y-1/2 text-royal-600"
              onClick={() => setMostrarSenha((v) => !v)}
              aria-pressed={mostrarSenha}
              aria-controls={`${ids}-senha`}
            >
              {mostrarSenha ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
              {mostrarSenha ? "Ocultar" : "Mostrar"}
              <span className="sr-only"> senha</span>
            </Button>
          </div>
          <CampoErro id={`${ids}-senha-erro`} mensagem={erros.senha} />
          <p id={`${ids}-senha-ajuda`} className="text-xs text-grafite-600 tabular" aria-live="polite">
            {tentativas > 0 && !bloqueado
              ? `Tentativas inválidas: ${tentativas} de ${MAX_TENTATIVAS}. Na ${MAX_TENTATIVAS}ª, o acesso é bloqueado por ${MINUTOS_BLOQUEIO} minutos.`
              : "Você pode colar a senha ou usar o gerenciador de senhas."}
          </p>
        </div>

        {tentativas > 0 ? (
          <div aria-hidden className="flex gap-1">
            {Array.from({ length: MAX_TENTATIVAS }, (_, i) => (
              <span
                key={i}
                className={cn("h-1.5 flex-1 rounded-full transition-colors duration-150", i < tentativas ? "bg-vermelho-700" : "bg-prata-300")}
              />
            ))}
          </div>
        ) : null}

        <Button type="submit" className="h-11 w-full text-[0.95rem]" disabled={bloqueado || enviando || offline}>
          {enviando ? (
            <>
              <LoaderCircle className="motion-safe:animate-spin" aria-hidden /> Entrando…
            </>
          ) : (
            <>
              Entrar <ArrowRight aria-hidden />
            </>
          )}
        </Button>

        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <button
            type="button"
            className="rounded font-semibold text-royal-600 underline-offset-4 hover:underline"
            onClick={() => {
              setEmailRecuperacao(email)
              irPara("recuperar")
            }}
          >
            Esqueci minha senha
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded text-grafite-600 underline-offset-4 hover:text-marinho-900 hover:underline"
            onClick={() => {
              setCodigo("")
              setCodigoAceito(false)
              irPara("segundo_fator")
            }}
          >
            <Smartphone className="size-3.5" aria-hidden /> Ver etapa de segundo fator
          </button>
        </div>

        <div className="space-y-2 border-t border-prata-100 pt-4 text-xs text-grafite-600">
          <p>Não há cadastro aberto. Para obter acesso, procure o administrador da plataforma.</p>
          <p className="flex items-start gap-1.5 rounded-md bg-prata-100 p-2.5 text-grafite-800">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-royal-600" aria-hidden />
            <span>
              Neste ambiente de demonstração o segundo fator não é exigido de ninguém (D33). Na produção, ele é
              obrigatório para administrador, Chefia, Subchefia, contratadas, órgãos externos e auditoria externa
              (D42).
            </span>
          </p>
          <p>
            Para testar o formulário, use um e-mail fictício, como <span className="font-mono text-marinho-900">u-che@exemplo.invalid</span>, e a
            senha <span className="font-mono text-marinho-900">{SENHA_DEMONSTRACAO}</span>.
          </p>
        </div>
      </form>
    )
  } else if (etapa === "segundo_fator") {
    const confirmar = (e: FormEvent) => {
      e.preventDefault()
      if (codigo.length < 6) {
        setErroCodigo("Digite os 6 dígitos do código.")
        return
      }
      if (codigo === "000000") {
        setErroCodigo("Código incorreto ou expirado. Use o código atual do aplicativo.")
        return
      }
      setErroCodigo(undefined)
      setCodigoAceito(true)
    }
    corpo = codigoAceito ? (
      <div className="space-y-5">
        <Aviso tom="sucesso" icone={CircleCheck} titulo="Código aceito (simulação)">
          Na produção, você seguiria para o painel do seu perfil.
        </Aviso>
        <Button type="button" variant="outline" className="h-11 w-full" onClick={() => irPara("entrar")}>
          <ArrowLeft aria-hidden /> Voltar ao login
        </Button>
      </div>
    ) : (
      <form onSubmit={confirmar} noValidate className="space-y-5">
        <Aviso tom="info" icone={FlaskConical} titulo="Prévia da etapa de produção">
          No ambiente de demonstração esta etapa não é exigida. Na produção, ela aparece para administrador, Chefia,
          Subchefia, contratadas, órgãos externos e auditoria externa, ou para quem ativou o recurso (RF-004).
        </Aviso>
        <div className="space-y-3">
          <p id={`${ids}-otp-rotulo`} className="text-sm text-grafite-800">
            Digite o código de 6 dígitos do seu aplicativo autenticador.
          </p>
          <CodigoSeisDigitos
            valor={codigo}
            onChange={(v) => {
              setCodigo(v)
              setErroCodigo(undefined)
            }}
            idRotulo={`${ids}-otp-rotulo`}
            idDescricao={erroCodigo ? `${ids}-otp-erro` : `${ids}-otp-dica`}
            invalido={Boolean(erroCodigo)}
          />
          <CampoErro id={`${ids}-otp-erro`} mensagem={erroCodigo} />
          <p id={`${ids}-otp-dica`} className="text-center text-xs text-grafite-600">
            Simulação: qualquer código de 6 dígitos é aceito; <span className="font-mono">000000</span> mostra o erro.
          </p>
        </div>
        <Button type="submit" className="h-11 w-full">
          Confirmar
        </Button>
        <div className="space-y-1 text-sm text-grafite-600">
          <p>Perdeu acesso ao aparelho? Procure o administrador. A troca do aparelho é feita só por ele e fica registrada.</p>
          <button type="button" className="inline-flex items-center gap-1 font-semibold text-royal-600 underline-offset-4 hover:underline" onClick={() => irPara("entrar")}>
            <ArrowLeft className="size-3.5" aria-hidden /> Voltar
          </button>
        </div>
      </form>
    )
  } else if (etapa === "recuperar") {
    corpo = (
      <form
        noValidate
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault()
          const r = z.string().trim().email().safeParse(emailRecuperacao)
          if (!r.success) {
            setErroRecuperacao("Digite um e-mail válido.")
            return
          }
          setErroRecuperacao(undefined)
          const usuario = dados.usuarios.find((u) => u.email.toLowerCase() === r.data.toLowerCase())
          auditar({
            usuarioId: usuario?.id ?? "nao-identificado",
            acao: "senha.recuperar",
            objeto: "Sessão",
            detalhe: "Pedido de link de uso único",
            resultado: "permitido",
          })
          irPara("link_enviado")
        }}
      >
        <p className="text-sm text-grafite-800">
          Informe o e-mail cadastrado. Enviaremos um link de uso único para criar uma nova senha.
        </p>
        <div className="space-y-1.5">
          <Label htmlFor={`${ids}-rec`}>E-mail</Label>
          <Input
            id={`${ids}-rec`}
            type="email"
            autoComplete="username"
            value={emailRecuperacao}
            onChange={(e) => setEmailRecuperacao(e.target.value)}
            aria-invalid={erroRecuperacao ? true : undefined}
            aria-describedby={erroRecuperacao ? `${ids}-rec-erro` : undefined}
            className={cn("h-11", erroRecuperacao && "border-vermelho-700")}
          />
          <CampoErro id={`${ids}-rec-erro`} mensagem={erroRecuperacao} />
        </div>
        <Button type="submit" className="h-11 w-full" disabled={offline}>
          Enviar link de recuperação
        </Button>
        <button type="button" className="inline-flex items-center gap-1 text-sm font-semibold text-royal-600 underline-offset-4 hover:underline" onClick={() => irPara("entrar")}>
          <ArrowLeft className="size-3.5" aria-hidden /> Voltar ao login
        </button>
      </form>
    )
  } else if (etapa === "link_enviado") {
    corpo = (
      <div className="space-y-5">
        <Aviso tom="info" icone={Mail}>
          Se o e-mail estiver cadastrado, enviaremos um link de uso único. Ele expira em pouco tempo e só funciona uma vez.
        </Aviso>
        <div className="rounded-lg border border-dashed border-prata-300 p-3">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-grafite-600">
            <FlaskConical className="size-3.5" aria-hidden /> Simular o que acontece depois
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button type="button" variant="outline" onClick={() => irPara("nova_senha")}>
              Abrir o link recebido
            </Button>
            <Button type="button" variant="outline" onClick={() => irPara("link_invalido")}>
              Abrir link já usado
            </Button>
          </div>
        </div>
        <button type="button" className="inline-flex items-center gap-1 text-sm font-semibold text-royal-600 underline-offset-4 hover:underline" onClick={() => irPara("entrar")}>
          <ArrowLeft className="size-3.5" aria-hidden /> Voltar ao login
        </button>
      </div>
    )
  } else if (etapa === "link_invalido") {
    corpo = (
      <div className="space-y-5">
        <Aviso tom="erro" icone={CircleX}>
          Este link já foi usado ou expirou. Peça um novo.
        </Aviso>
        <Button type="button" className="h-11 w-full" onClick={() => irPara("recuperar")}>
          Pedir novo link
        </Button>
      </div>
    )
  } else if (etapa === "nova_senha") {
    corpo = (
      <form
        noValidate
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault()
          setTentouSalvar(true)
          if (requisitos.every((r) => r.ok)) {
            setNovaSenha("")
            setConfirmacao("")
            setTentouSalvar(false)
            setTentativas(0)
            setBloqueado(false)
            irPara("senha_salva")
          }
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor={`${ids}-nova`}>Nova senha</Label>
          <Input
            id={`${ids}-nova`}
            type="password"
            autoComplete="new-password"
            value={novaSenha}
            onChange={(e) => setNovaSenha(e.target.value)}
            aria-describedby={`${ids}-req`}
            aria-invalid={tentouSalvar && !requisitos[0].ok ? true : undefined}
            className="h-11"
          />
          {vazada ? <CampoErro id={`${ids}-vazada`} mensagem="Esta senha aparece em vazamentos conhecidos. Escolha outra." /> : null}
          {tentouSalvar && novaSenha.length < 12 ? <CampoErro id={`${ids}-curta`} mensagem="Use pelo menos 12 caracteres." /> : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${ids}-conf`}>Confirme a nova senha</Label>
          <Input
            id={`${ids}-conf`}
            type="password"
            autoComplete="new-password"
            value={confirmacao}
            onChange={(e) => setConfirmacao(e.target.value)}
            className="h-11"
          />
        </div>
        <ul id={`${ids}-req`} className="space-y-1.5 rounded-lg bg-prata-100 p-3 text-sm" aria-label="Requisitos da senha">
          {requisitos.map((r) => (
            <li key={r.texto} className={cn("flex items-center gap-2", r.ok ? "text-verde-700" : "text-grafite-600")}>
              {r.ok ? <CircleCheck className="size-4" aria-hidden /> : <CircleX className="size-4" aria-hidden />}
              <span>
                {r.texto}
                <span className="sr-only">{r.ok ? ": atendido" : ": não atendido"}</span>
              </span>
            </li>
          ))}
        </ul>
        <Button type="submit" className="h-11 w-full">
          Salvar nova senha
        </Button>
      </form>
    )
  } else {
    corpo = (
      <div className="space-y-5">
        <Aviso tom="sucesso" icone={Check}>
          Senha alterada. O link usado deixou de valer. Entre com a nova senha.
        </Aviso>
        <Button type="button" className="h-11 w-full" onClick={() => irPara("entrar")}>
          Ir para o login
        </Button>
      </div>
    )
  }

  return (
    <Entrada className="elev-3 w-full max-w-[400px] rounded-2xl bg-white">
      <div className="h-1 rounded-t-2xl bg-gradient-to-r from-marinho-800 via-royal-600 to-marinho-800" aria-hidden />
      <div className="p-5 sm:p-7">
        <h1 className="mb-1 text-2xl font-semibold tracking-tight text-marinho-900">{TITULOS[etapa]}</h1>
        <p className="mb-6 text-sm text-grafite-600">
          {etapa === "entrar" ? "Use o e-mail e a senha da sua conta." : "Plataforma DPE · PMRO"}
        </p>
        <Entrada key={etapa}>{corpo}</Entrada>
      </div>
    </Entrada>
  )
}

// ------------------------------------------------------------------ Seletor de demonstração

function SeletorDemonstracao() {
  const { dados, entrar } = useArmazem()
  const auditar = useAuditoriaComo()
  const router = useRouter()
  const perfis = Object.keys(PERFIS) as Perfil[]

  const entrarComo = (p: Perfil) => {
    const usuarioId = USUARIO_PADRAO_POR_PERFIL[p]
    auditar({ usuarioId, acao: "login", objeto: "Sessão", detalhe: `Entrada de demonstração como ${PERFIS[p]}`, resultado: "permitido" })
    entrar(p)
    toast.success(`Você entrou como: ${PERFIS[p]}`)
    router.push("/inicio")
  }

  return (
    <section aria-labelledby="titulo-demo" className="w-full max-w-3xl">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="titulo-demo" className="flex items-center gap-2 text-lg font-semibold text-marinho-900">
            <FlaskConical className="size-5 text-royal-600" aria-hidden /> Entrar como (demonstração)
          </h2>
          <p className="text-sm text-grafite-600">
            Escolha um dos 13 perfis para ver a plataforma do ponto de vista dele. Dá para trocar depois, no menu do usuário.
          </p>
        </div>
      </div>
      <div className="space-y-6">
        {GRUPOS_PERFIL.map((g) => (
          <div key={g.id} role="group" aria-labelledby={`grupo-${g.id}`}>
            <h3 id={`grupo-${g.id}`} className="mb-2 text-xs font-semibold tracking-[0.12em] text-grafite-600 uppercase">
              {g.titulo} <span className="font-normal tracking-normal normal-case">· {g.descricao}</span>
            </h3>
            <ul className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
              {perfis
                .filter((p) => INFO_PERFIS[p].grupo === g.id)
                .map((p) => {
                  const info = INFO_PERFIS[p]
                  const Icone = info.icone
                  const usuario = dados.usuarios.find((u) => u.id === USUARIO_PADRAO_POR_PERFIL[p])
                  return (
                    <li key={p}>
                      <button
                        type="button"
                        onClick={() => entrarComo(p)}
                        className="card-interativo group elev-1 flex h-full w-full items-start gap-3 rounded-xl border border-transparent bg-white p-3.5 text-left hover:border-royal-600/40"
                      >
                        <span
                          className={cn(
                            "grid size-10 shrink-0 place-items-center rounded-lg transition-colors duration-150",
                            g.id === "dpe"
                              ? "bg-marinho-900 text-ouro-500"
                              : g.id === "pmro"
                                ? "bg-marinho-700 text-white"
                                : "bg-prata-100 text-marinho-700 ring-1 ring-prata-300",
                          )}
                        >
                          <Icone className="size-5" aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-marinho-900">{PERFIS[p]}</span>
                            <ArrowRight
                              className="size-4 shrink-0 text-royal-600 opacity-0 transition-[opacity,transform] duration-150 group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-visible:opacity-100"
                              aria-hidden
                            />
                          </span>
                          <span className="mt-0.5 block text-xs text-grafite-600">
                            {usuario ? `${usuario.posto} ${usuario.nome}` : ""}
                          </span>
                          <span className="mt-1.5 block text-xs leading-snug text-grafite-800">{info.resumo}</span>
                          {info.segundoFatorProducao ? (
                            <span className="mt-2 inline-flex items-center gap-1 rounded bg-prata-100 px-1.5 py-0.5 text-[0.7rem] font-semibold text-grafite-600">
                              <ShieldCheck className="size-3" aria-hidden /> 2FA obrigatório na produção
                            </span>
                          ) : null}
                        </span>
                      </button>
                    </li>
                  )
                })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

// ------------------------------------------------------------------ Tela

export function TelaLogin() {
  return (
    <div className="flex min-h-dvh flex-col bg-prata-100">
      <div className="flex items-center justify-center gap-2 bg-ouro-500 px-4 py-1.5 text-center text-xs font-semibold tracking-wide text-marinho-900">
        <FlaskConical className="size-3.5 shrink-0" aria-hidden />
        HOMOLOGAÇÃO · DADOS FICTÍCIOS · nenhum dado real é usado neste ambiente
      </div>
      <div className="grid flex-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <PainelInstitucional />
        <main id="conteudo" tabIndex={-1} className="flex min-w-0 flex-col items-center gap-10 px-4 py-8 outline-none sm:px-8 lg:py-14">
          <CartaoAcesso />
          <SeletorDemonstracao />
          <p className="max-w-3xl text-center text-xs text-grafite-600">
            Protótipo clicável da Plataforma DPE. Todos os nomes, números de processo e valores são fictícios (D31).
          </p>
        </main>
      </div>
    </div>
  )
}
