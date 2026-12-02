"use client"

import { Bell, Mail, Send, ShieldCheck, Smartphone } from "lucide-react"
import type { Notificacao } from "@/lib/dominio/tipos"

/** Texto padrão fora da plataforma: só número do processo e tipo do evento (D35, RF-123C). */
export function textoExterno(n: Notificacao) {
  return { titulo: `${n.processoNumero} · ${n.tipo}`, link: "https://dpe.exemplo.invalid/n/" + n.id }
}

export function PreviaEmail({ n, email }: { n: Notificacao; email: string }) {
  const t = textoExterno(n)
  return (
    <figure className="overflow-hidden rounded-xl border border-prata-300 bg-white">
      <figcaption className="flex items-center gap-2 border-b border-prata-300 bg-prata-100 px-4 py-2 text-xs font-semibold text-grafite-600">
        <Mail className="size-3.5" aria-hidden /> Prévia do e-mail
      </figcaption>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border-b border-prata-100 px-4 py-3 text-xs">
        <dt className="text-grafite-600">De</dt>
        <dd className="text-grafite-800">Plataforma DPE &lt;nao-responda@exemplo.invalid&gt;</dd>
        <dt className="text-grafite-600">Para</dt>
        <dd className="break-all text-grafite-800">{email}</dd>
        <dt className="text-grafite-600">Assunto</dt>
        <dd className="font-semibold text-grafite-800">[DPE] {t.titulo}</dd>
      </dl>
      <div className="space-y-3 px-4 py-4 text-sm text-grafite-800">
        <p>Há um novo aviso para você na Plataforma DPE.</p>
        <p>
          <span className="font-semibold">Processo:</span> <span className="font-mono">{n.processoNumero}</span>
          <br />
          <span className="font-semibold">Evento:</span> {n.tipo}
        </p>
        <p>
          <span className="inline-flex rounded-lg bg-royal-600 px-3 py-1.5 text-sm font-semibold text-white">Abrir a plataforma</span>
        </p>
        <p className="text-xs text-grafite-600">O link exige login. Os detalhes só aparecem dentro da plataforma, para quem tem acesso.</p>
      </div>
    </figure>
  )
}

export function PreviaPush({ n }: { n: Notificacao }) {
  const t = textoExterno(n)
  return (
    <figure className="rounded-2xl bg-marinho-900 p-3">
      <figcaption className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-celeste-200">
        <Smartphone className="size-3.5" aria-hidden /> Aviso no celular
      </figcaption>
      <div className="flex gap-2.5 rounded-xl bg-white/95 p-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-marinho-900 text-[0.6rem] font-black text-ouro-500" aria-hidden>
          DPE
        </span>
        <span className="min-w-0 text-xs leading-snug text-grafite-800">
          <span className="flex justify-between gap-2 font-semibold">
            Plataforma DPE <span className="font-normal text-grafite-600">agora</span>
          </span>
          <span className="block">{t.titulo}</span>
        </span>
      </div>
    </figure>
  )
}

export function PreviaTelegram({ n }: { n: Notificacao }) {
  const t = textoExterno(n)
  return (
    <figure className="rounded-2xl border border-prata-300 bg-celeste-200/40 p-3">
      <figcaption className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-marinho-900">
        <Send className="size-3.5" aria-hidden /> Telegram · conversa privada com o bot
      </figcaption>
      <div className="max-w-[18rem] rounded-xl rounded-tl-sm bg-white p-3 text-xs leading-snug text-grafite-800 shadow-[var(--shadow-elev-1)]">
        <p className="font-semibold">Aviso DPE: {t.titulo}</p>
        <p className="mt-1 text-royal-600 underline">Abrir na plataforma</p>
      </div>
      <p className="mt-2 text-[0.7rem] text-grafite-600">O bot só avisa. Não aceita aprovação, ciência nem resposta.</p>
    </figure>
  )
}

export function NotaPrivacidade() {
  return (
    <p className="flex items-start gap-1.5 text-xs text-grafite-600">
      <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-verde-700" aria-hidden />
      Fora da plataforma vão só o número do processo e o tipo do evento: sem título, valores ou dados pessoais (D35).
    </p>
  )
}

export const ICONES_CANAL = {
  painel: { icone: Bell, rotulo: "Painel" },
  email: { icone: Mail, rotulo: "E-mail" },
  push: { icone: Smartphone, rotulo: "Celular" },
  telegram: { icone: Send, rotulo: "Telegram" },
} as const
