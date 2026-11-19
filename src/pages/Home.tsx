import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Play,
  BookOpen,
  Calendar,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { loadAudiobookProgress, saveAudiobookProgress } from '@/lib/storage'
import { allGuideChapters, plan21Days, getChapterById, convertDayToGuidePart } from '@/data'
import { AudiobookProgress } from '@/types/guide'

export default function Home() {
  const navigate = useNavigate()
  const [progress, setProgress] = useState<AudiobookProgress | null>(null)

  useEffect(() => {
    setProgress(loadAudiobookProgress())
  }, [])

  const savedChapter = progress?.lastChapterId
    ? progress.lastChapterId.startsWith('dia-')
      ? convertDayToGuidePart(parseInt(progress.lastChapterId.replace('dia-', ''), 10))
      : getChapterById(progress.lastChapterId)
    : undefined

  const totalItems = allGuideChapters.length + plan21Days.length
  const completedCount =
    (progress?.completedChapters?.length || 0) + (progress?.completedDays?.length || 0)
  const progressPercent = Math.min(100, Math.round((completedCount / totalItems) * 100))

  // Ponto de retomada real: só existe quando há um capítulo identificado e
  // alguma escuta registrada (parágrafo avançado, outro capítulo ou item concluído).
  const hasResumePoint =
    !!progress &&
    !!savedChapter &&
    (progress.lastParagraphIndex > 0 || progress.lastChapterId !== 'intro' || completedCount > 0)

  const handleResume = () => {
    navigate(`/ouvir/${progress?.lastChapterId || 'intro'}`)
  }

  const handleListenIntro = () => {
    navigate('/ouvir/intro?autoplay=1')
  }

  const handleResetProgress = () => {
    if (window.confirm('¿Seguro que deseas reiniciar tu progreso de escucha?')) {
      const reset = saveAudiobookProgress({
        lastChapterId: 'intro',
        lastParagraphIndex: 0,
        completedChapters: [],
        completedDays: [],
      })
      setProgress(reset)
    }
  }

  return (
    <div className="py-8 md:py-14 space-y-12 max-w-6xl mx-auto px-4">
      {/* Hero: Portada del audiolibro */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-950 via-slate-900 to-amber-900 text-white p-6 sm:p-10 md:p-14 shadow-2xl border border-amber-500/20">
        <div className="absolute -right-24 -top-24 w-96 h-96 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-24 -bottom-24 w-96 h-96 bg-orange-600/20 rounded-full blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-center relative z-10">
          {/* Portada visual 3D estilo libro */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative group [perspective:1000px]">
              <div className="w-64 sm:w-72 md:w-80 aspect-[3/4] rounded-2xl bg-gradient-to-b from-amber-700 via-amber-800 to-amber-950 p-6 md:p-8 flex flex-col justify-between shadow-2xl border border-amber-400/30 transform transition-transform duration-300 hover:scale-105 hover:rotate-1">
                {/* Cabecera del libro */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-amber-100 text-xs tracking-wider uppercase font-semibold">
                    <span>Audiolibro oficial</span>
                    <Badge
                      variant="outline"
                      className="text-amber-100 border-amber-300/60 bg-amber-950/60"
                    >
                      Español
                    </Badge>
                  </div>
                  <div className="h-0.5 w-12 bg-amber-400/60 my-2" />
                </div>

                {/* Título del libro */}
                <div className="space-y-3 my-auto">
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight drop-shadow-md">
                    Habla en público con más confianza
                  </h1>
                  <p className="text-xs sm:text-sm text-amber-50 leading-relaxed font-medium">
                    El método práctico para transformar tu comunicación, superar el miedo escénico y
                    conectar con cualquier audiencia.
                  </p>
                </div>

                {/* Pie del libro */}
                <div className="pt-4 border-t border-amber-400/20 flex items-center justify-between text-xs text-amber-100">
                  <span>7 partes · 21 días</span>
                  <span className="flex items-center gap-1 font-semibold text-amber-200">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    Web Audio
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Llamada principal y controles */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-100 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                Audiolibro web con narración en voz alta
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
                Habla en público con más confianza
              </h2>
              <p className="text-base sm:text-lg text-white/95 max-w-xl leading-relaxed">
                Escucha la guía completa en español y practica con el plan de 21 días. Sigue cada
                párrafo en pantalla y ajusta la velocidad a tu ritmo.
              </p>
            </div>

            {/* Retomada e progresso */}
            {hasResumePoint && savedChapter && (
              <div className="p-4 rounded-xl bg-white/10 border border-white/15 backdrop-blur-sm space-y-2">
                <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <span className="text-white font-medium min-w-0 truncate">
                    Te quedaste en {savedChapter.title}
                  </span>
                  <span className="font-bold text-amber-300 shrink-0">
                    {progressPercent}% completado
                  </span>
                </div>
                <Progress
                  value={progressPercent}
                  className="h-2 bg-white/15 [&>div]:bg-amber-400"
                />
              </div>
            )}

            {/* Ações principais */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              {hasResumePoint ? (
                <Button
                  size="lg"
                  onClick={handleResume}
                  className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-7 h-13 shadow-lg shadow-amber-500/30 text-base flex items-center justify-center gap-2 group"
                >
                  <Play className="w-5 h-5 fill-slate-950 transition-transform group-hover:scale-110" />
                  Continuar donde me quedé
                </Button>
              ) : (
                <Button
                  size="lg"
                  onClick={handleListenIntro}
                  className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-7 h-13 shadow-lg shadow-amber-500/30 text-base flex items-center justify-center gap-2 group"
                >
                  <Play className="w-5 h-5 fill-slate-950 transition-transform group-hover:scale-110" />
                  Escuchar la introducción
                </Button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-white/40 text-white hover:bg-white/15 hover:text-white h-13 text-base"
              >
                <Link to="/sumario" className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Ver el índice completo
                </Link>
              </Button>

              <Button
                asChild
                variant="ghost"
                size="lg"
                className="text-amber-200 hover:text-amber-100 hover:bg-white/10 h-13 text-base"
              >
                <Link to="/plano-21-dias" className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Abrir el plan de 21 días
                </Link>
              </Button>
            </div>

            {/* Reiniciar progreso */}
            {completedCount > 0 && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleResetProgress}
                  className="text-xs text-white/90 hover:text-white flex items-center gap-1 transition-colors underline-offset-4 hover:underline"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reiniciar progreso de escucha
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Destacados del contenido */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h3 className="text-2xl font-bold tracking-tight text-foreground">
              Estructura del audiolibro
            </h3>
            <p className="text-sm text-foreground/70">
              Todo el contenido original organizado para escuchar a tu ritmo
            </p>
          </div>
          <Link
            to="/sumario"
            className="text-sm font-semibold text-amber-700 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300 flex items-center gap-1"
          >
            Explorar todas las partes <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Tarjeta 1: Las 7 partes */}
          <Card className="border-border hover:border-amber-500/40 transition-all hover:shadow-md group">
            <CardContent className="p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold">
                7
              </div>
              <h4 className="font-bold text-lg text-foreground group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
                Las 7 partes de la guía
              </h4>
              <p className="text-xs text-foreground/70 leading-relaxed">
                Del dominio mental y la respiración al lenguaje corporal, el storytelling y el
                control de imprevistos.
              </p>
              <Link
                to="/sumario"
                className="text-xs font-semibold text-primary inline-flex items-center gap-1 pt-2"
              >
                Ver capítulos <ArrowRight className="w-3 h-3" />
              </Link>
            </CardContent>
          </Card>

          {/* Tarjeta 2: Plan de 21 días */}
          <Card className="border-border hover:border-blue-500/40 transition-all hover:shadow-md group">
            <CardContent className="p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold">
                21
              </div>
              <h4 className="font-bold text-lg text-foreground group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors">
                Plan de 21 días
              </h4>
              <p className="text-xs text-foreground/70 leading-relaxed">
                Sesiones diarias con narración guiada, registros de reflexión y listas de
                verificación prácticas.
              </p>
              <Link
                to="/plano-21-dias"
                className="text-xs font-semibold text-primary inline-flex items-center gap-1 pt-2"
              >
                Abrir calendario <ArrowRight className="w-3 h-3" />
              </Link>
            </CardContent>
          </Card>

          {/* Tarjeta 3: Modelos completos */}
          <Card className="border-border hover:border-emerald-500/40 transition-all hover:shadow-md group">
            <CardContent className="p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold">
                3
              </div>
              <h4 className="font-bold text-lg text-foreground group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                Modelos de discurso
              </h4>
              <p className="text-xs text-foreground/70 leading-relaxed">
                Guiones narrados íntegramente: pitch ejecutivo, discurso motivacional de liderazgo y
                charla estilo TED.
              </p>
              <Link
                to="/ouvir/ejemplo-1"
                className="text-xs font-semibold text-primary inline-flex items-center gap-1 pt-2"
              >
                Escuchar el pitch ejecutivo <ArrowRight className="w-3 h-3" />
              </Link>
            </CardContent>
          </Card>

          {/* Tarjeta 4: Extras y checklist */}
          <Card className="border-border hover:border-purple-500/40 transition-all hover:shadow-md group">
            <CardContent className="p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/15 text-purple-700 dark:text-purple-300 flex items-center justify-center font-bold">
                +
              </div>
              <h4 className="font-bold text-lg text-foreground group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors">
                Extras y emergencia
              </h4>
              <p className="text-xs text-foreground/70 leading-relaxed">
                Protocolo express de 5 minutos antes de hablar, glosario de oratoria y la lista
                maestra de verificación.
              </p>
              <Link
                to="/ouvir/extra-emergencia"
                className="text-xs font-semibold text-primary inline-flex items-center gap-1 pt-2"
              >
                Protocolo de 5 min <ArrowRight className="w-3 h-3" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Cómo funciona el reproductor */}
      <section className="rounded-2xl border bg-card p-6 md:p-8 space-y-6">
        <h3 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          Recursos del audiolibro web
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-semibold text-foreground">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Narración en voz alta en español
            </div>
            <p className="text-xs text-foreground/70 leading-relaxed">
              Usa la síntesis de voz (Web Speech API) del propio navegador, gratuita y sin límite de
              horas.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 font-semibold text-foreground">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Seguimiento del texto sincronizado
            </div>
            <p className="text-xs text-foreground/70 leading-relaxed">
              El párrafo que se narra en ese momento se resalta en pantalla, con desplazamiento
              automático para una lectura guiada.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 font-semibold text-foreground">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Control de velocidad y retomada
            </div>
            <p className="text-xs text-foreground/70 leading-relaxed">
              Elige entre 0.8x, 1x, 1.25x y 1.5x. Si cierras la app, el navegador recuerda justo
              dónde te quedaste.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
