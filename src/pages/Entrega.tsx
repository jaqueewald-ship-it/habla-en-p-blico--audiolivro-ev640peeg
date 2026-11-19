/* Página pública de entrega (/entrega) — material de instrucciones en español para el
   cliente final del usuario. No forma parte del audiolibro en sí. */

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const ACCESS_URL = 'https://conversor-de-audiolivro-db64f.goskip.app'

const USAGE_STEPS: string[] = [
  'Abre el enlace en el navegador de tu celular o computadora (Chrome, Safari, Edge o cualquier navegador actual).',
  'En la pantalla de inicio, toca «Continuar donde me quedé» para retomar la escucha, o abre el «Índice» para ver todo.',
  'Elige el contenido: una de las 7 partes de la guía, los ejemplos prácticos, el plan de 21 días o los extras.',
  'Toca el botón «Reproducir» para escuchar la narración en español, siguiendo el texto destacado en pantalla.',
  'Usa los controles del reproductor: Reproducir/Pausar, Párrafo anterior o Párrafo siguiente, y ajusta la velocidad de 0,75x a 1,5x.',
  'En el selector del reproductor, elige la voz femenina o masculina de la narración.',
  'El progreso se guarda automáticamente en el propio navegador: al volver al enlace, el audiolibro continúa donde te quedaste.',
]

const FAQ: { question: string; answer: string }[] = [
  {
    question: '¿Necesito inicio de sesión o contraseña?',
    answer: 'No. El audiolibro está abierto: basta con acceder al enlace y empezar a escuchar.',
  },
  {
    question: '¿Funciona en el celular?',
    answer: 'Sí. Funciona en cualquier navegador, en el celular o en la computadora.',
  },
  {
    question: '¿El progreso pasa a otro dispositivo?',
    answer:
      'No. El progreso queda guardado en el navegador de cada dispositivo; si cambias de dispositivo, abre el índice y retoma manualmente.',
  },
  {
    question: '¿Puedo descargar el audio?',
    answer:
      'No. La narración se genera en tiempo real por el navegador mientras escuchas, por eso necesitas conexión a internet para escuchar.',
  },
]

const FAQ_ICONS = ['🔓', '📱', '💾', '⬇️'] as const

function CopyLinkRow() {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ACCESS_URL)
    } catch {
      // Sin permiso del portapapeles: el enlace sigue visible como texto para copiarlo manualmente.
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
          {copied ? '¡Enlace copiado!' : 'Copiar enlace'}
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
            Audiolibro — Habla en público con más confianza
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground">
            Guía práctica en español, en formato de audiolibro con narración por voz, para
            desarrollar confianza al hablar en público.
          </p>
        </header>

        {/* Acceso */}
        <Card className="mb-8 border-amber-500/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <span aria-hidden="true">🔗</span> Acceso al audiolibro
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
                  Abrir el audiolibro
                </a>
              </Button>
            </div>
            <div>
              <p className="mb-1 text-sm font-medium text-muted-foreground">
                O copia el enlace de abajo:
              </p>
              <CopyLinkRow />
            </div>
          </CardContent>
        </Card>

        {/* Instrucciones de uso */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-xl">Cómo usar — paso a paso</CardTitle>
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

        {/* Consejos de voz */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-xl">Consejos para mejorar la voz</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 leading-relaxed">
            <p>
              La narración usa las <strong>voces ya instaladas en tu propio dispositivo</strong>,
              por eso la calidad del audio puede variar de un dispositivo a otro. Para una voz más
              natural, sigue estos consejos:
            </p>
            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-0.5">
                  📱
                </span>
                <span>
                  <strong>En el iPhone:</strong> ve a Ajustes → Accesibilidad → Contenido hablado →
                  Voces → Español y descarga la voz <strong>«Mónica (mejorada)»</strong> para una
                  narración más clara y natural.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-0.5">
                  💻
                </span>
                <span>
                  <strong>En la computadora:</strong> prefiere usar Chrome o Edge, con voces en
                  español instaladas en el sistema; la calidad es mucho mejor.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-0.5">
                  📶
                </span>
                <span>
                  <strong>Importante:</strong> es necesario estar conectado a internet para escuchar
                  la narración.
                </span>
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* Preguntas frecuentes */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-xl">Preguntas frecuentes</CardTitle>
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

        {/* Acciones — impresas fuera */}
        <div data-no-print className="flex flex-col items-center gap-3 pb-6">
          <Button
            type="button"
            size="lg"
            onClick={() => window.print()}
            className="w-full bg-amber-500 text-amber-950 hover:bg-amber-400 sm:w-auto"
          >
            🖨️ Guardar instrucciones en PDF
          </Button>
          <p className="max-w-md text-center text-sm text-muted-foreground">
            En la ventana de impresión, elige «Guardar como PDF». Guarda el archivo para subirlo a
            Hotmart junto con el producto.
          </p>
        </div>

        <footer className="border-t pt-6 text-center text-xs text-muted-foreground">
          <p>Audiolibro — Habla en público con más confianza · Material de entrega en español.</p>
        </footer>
      </div>
    </div>
  )
}
