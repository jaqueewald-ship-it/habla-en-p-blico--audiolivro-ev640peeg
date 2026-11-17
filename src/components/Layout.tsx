/* Layout Component - A component that wraps the main content of the app
   - Use this file to add a header, footer, or other elements that should be present on every page
   - This component is used in the App.tsx file to wrap the main content of the app */

import { Outlet } from 'react-router-dom'
import { Navbar } from './Navbar'

export default function Layout() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 dark:bg-slate-950/50 text-foreground selection:bg-amber-500/20 selection:text-amber-900 dark:selection:text-amber-200">
      <Navbar />
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
      <footer className="border-t py-6 bg-background text-xs text-muted-foreground">
        <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <p>
            Guía <strong>Habla con más confianza</strong> · Audiolibro práctico en español con
            narración por voz sintetizada en tiempo real.
          </p>
          <p className="text-muted-foreground/80">Progresso salvo localmente no seu navegador.</p>
        </div>
      </footer>
    </div>
  )
}
