import { Link, useLocation } from 'react-router-dom'
import { BookOpen, Calendar, Home, Volume2, Bookmark } from 'lucide-react'
import { loadAudiobookProgress } from '@/lib/storage'
import { useState, useEffect } from 'react'

export const Navbar = () => {
  const location = useLocation()
  const [lastChapter, setLastChapter] = useState('intro')

  useEffect(() => {
    const prog = loadAudiobookProgress()
    if (prog.lastChapterId) {
      setLastChapter(prog.lastChapterId)
    }
  }, [location.pathname])

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true
    if (path !== '/' && location.pathname.startsWith(path)) return true
    return false
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 shadow-xs">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-white transition-all shadow-xs">
            <Volume2 className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-base md:text-lg tracking-tight block leading-tight text-foreground">
              Habla con más confianza
            </span>
            <span className="text-xs text-muted-foreground block -mt-0.5">
              Audiolibro Guiado en Español
            </span>
          </div>
        </Link>

        {/* Navigation links */}
        <nav className="flex items-center gap-1 sm:gap-2">
          <Link
            to="/"
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
              isActive('/') && location.pathname === '/'
                ? 'bg-primary/10 text-primary font-semibold'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
            }`}
          >
            <Home className="w-4 h-4" />
            <span className="hidden sm:inline">Início</span>
          </Link>

          <Link
            to="/sumario"
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
              isActive('/sumario')
                ? 'bg-primary/10 text-primary font-semibold'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Sumário</span>
          </Link>

          <Link
            to="/plano-21-dias"
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
              isActive('/plano-21-dias')
                ? 'bg-primary/10 text-primary font-semibold'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Plano 21 Dias</span>
          </Link>

          <Link
            to={`/ouvir/${lastChapter}`}
            className={`ml-1 px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 border border-amber-500/30 ${
              isActive('/ouvir')
                ? 'bg-amber-500 text-white shadow-xs'
                : 'bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 dark:text-amber-300'
            }`}
            title="Ir para o player"
          >
            <Bookmark className="w-4 h-4" />
            <span className="hidden md:inline">Ouvir</span>
          </Link>
        </nav>
      </div>
    </header>
  )
}
