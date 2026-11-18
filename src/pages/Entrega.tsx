/* Página pública de entrega (/entrega) — material de instruções em português
   para o cliente final do usuário. Não faz parte do audiolivro em si. */

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const ACCESS_URL = 'https://conversor-de-audiolivro-db64f.goskip.app'

const USAGE_STEPS: string[] = [
  'Abra o link no navegador do seu celular ou computador (Chrome, Safari, Edge — qualquer navegador atual).',
  'Na tela inicial, toque em “Continuar de onde parei” para retomar a escuta, ou abra o “Sumário” para ver tudo.',
  'Escolha o conteúdo: uma das 7 partes da guia, os exemplos práticos, o plano de 21 dias ou os extras.',
  'Toque no botão de play para ouvir a narração em espanhol, acompanhando o texto destacado na tela.',
  'Use os controles do player: play/pause, voltar ou avançar parágrafo e ajustar a velocidade de 0,75x a 1,5x.',
  'No seletor do player, escolha a voz feminina ou masculina da narração.',
  'O progresso é salvo automaticamente no próprio navegador: ao voltar ao link, o audiolivro continua de onde você parou.',
]

const FAQ: { question: string; answer: string }[] = [
  {
    question: 'Preciso de login ou senha?',
    answer: 'Não. O audiolivro é aberto: basta acessar o link e começar a ouvir.',
  },
  {
    question: 'Funciona no celular?',
    answer: 'Sim. Funciona em qualquer navegador, no celular ou no computador.',
  },
  {
    question: 'O progresso passa para outro aparelho?',
    answer:
      'Não. O progresso fica salvo no navegador de cada dispositivo — se trocar de aparelho, basta abrir o sumário e retomar manualmente.',
  },
  {
    question: 'Posso baixar o áudio?',
    answer:
      'Não. A narração é gerada em tempo real pelo navegador enquanto você escuta, por isso é necessário ter internet para ouvir.',
  },
]

const FAQ_ICONS = ['🔓', '📱', '💾', '⬇️'] as const

function CopyLinkRow() {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ACCESS_URL)
    } catch {
      // Sem permissão da área de transferência: o link continua visível como texto para copiar manualmente.
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex flex-col gap-2">
      <a
        href={ACCESS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="break-all font-medium underline decoration-amber-500 decoration-2 underline-offset-4 hover:text-amber-700 dark:hover:text-amber-300"
      >
        {ACCESS_URL}
      </a>
      <div data-no-print>
        <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
          {copied ? 'Link copiado!' : 'Copiar link'}
        </Button>
      </div>
    </div>
  )
}

export default function Entrega() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto max-w-3xl px-4 py-10 sm:py-14">
        <header className="mb-10 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-500">
            Material de entrega
          </p>
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
            Audiolivro — Habla en público con más confianza
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground">
            Guia prática em espanhol, em formato de audiolivro com narração por voz, para
            desenvolver confiança ao falar em público.
          </p>
        </header>

        {/* Acesso */}
        <Card className="mb-8 border-amber-500/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <span aria-hidden="true">🔗</span> Acesso ao audiolivro
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div data-no-print>
              <Button
                asChild
                size="lg"
                className="w-full bg-amber-500 text-amber-950 hover:bg-amber-400 sm:w-auto"
              >
                <a href={ACCESS_URL} target="_blank" rel="noopener noreferrer">
                  Abrir o audiolivro
                </a>
              </Button>
            </div>
            <div>
              <p className="mb-1 text-sm font-medium text-muted-foreground">
                Ou copie o link abaixo:
              </p>
              <CopyLinkRow />
            </div>
          </CardContent>
        </Card>

        {/* Instruções de uso */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-xl">Como usar — passo a passo</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-4">
              {USAGE_STEPS.map((step, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span
                    className={cn(
                      'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
                      'bg-amber-500 text-sm font-bold text-amber-950',
                    )}
                  >
                    {index + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        {/* Dicas de voz */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-xl">Dicas para melhorar a voz</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 leading-relaxed">
            <p>
              A narração usa as <strong>vozes já instaladas no seu próprio aparelho</strong>, por
              isso a qualidade do áudio pode variar de um dispositivo para outro. Para uma voz mais
              natural, siga as dicas abaixo:
            </p>
            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-0.5">
                  📱
                </span>
                <span>
                  <strong>No iPhone:</strong> vá em Ajustes → Acessibilidade → Conteúdo Falado →
                  Vozes → Espanhol e baixe a voz <strong>“Mónica (melhorada)”</strong> para uma
                  narração mais clara e natural.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-0.5">
                  💻
                </span>
                <span>
                  <strong>No computador:</strong> prefira usar o Chrome ou o Edge, com vozes em
                  espanhol instaladas no sistema — a qualidade fica bem melhor.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-0.5">
                  📶
                </span>
                <span>
                  <strong>Importante:</strong> é necessário estar conectado à internet para ouvir a
                  narração.
                </span>
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* FAQ */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-xl">Perguntas frequentes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {FAQ.map((item, index) => (
              <div key={index} className="rounded-lg border bg-muted/40 p-4">
                <p className="flex items-start gap-2 font-semibold">
                  <span aria-hidden="true">{FAQ_ICONS[index]}</span> {item.question}
                </p>
                <p className="mt-1 leading-relaxed text-muted-foreground">{item.answer}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Ações — impressas fora */}
        <div data-no-print className="flex flex-col items-center gap-3 pb-6">
          <Button
            type="button"
            size="lg"
            onClick={() => window.print()}
            className="w-full bg-amber-500 text-amber-950 hover:bg-amber-400 sm:w-auto"
          >
            🖨️ Salvar instruções em PDF
          </Button>
          <p className="max-w-md text-center text-sm text-muted-foreground">
            Na janela de impressão, escolha “Salvar como PDF”. Guarde o arquivo para subir na
            Hotmart junto com o produto.
          </p>
        </div>

        <footer className="border-t pt-6 text-center text-xs text-muted-foreground">
          <p>
            Audiolivro — Habla en público con más confianza · Narração em espanhol, instruções em
            português.
          </p>
        </footer>
      </div>
    </div>
  )
}
