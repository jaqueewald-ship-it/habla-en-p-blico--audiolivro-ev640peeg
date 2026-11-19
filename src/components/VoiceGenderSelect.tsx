import { Volume2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { VoiceGender } from '@/types/guide'

interface VoiceGenderSelectProps {
  value: VoiceGender
  onChange: (gender: VoiceGender) => void
  className?: string
}

/**
 * Selector de género de voz de la narración (Femenina / Masculina).
 * Reutilizado no reproductor de capítulo y en el Plan de 21 días.
 */
export function VoiceGenderSelect({ value, onChange, className }: VoiceGenderSelectProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-full bg-muted/70 p-0.5 border border-border',
        className,
      )}
      role="group"
      aria-label="Género de la voz de la narración"
    >
      <Volume2 className="w-3.5 h-3.5 text-amber-500 ml-2 mr-0.5 shrink-0" />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => onChange('femenina')}
        aria-pressed={value === 'femenina'}
        className={cn(
          'h-7 px-2.5 text-xs rounded-full font-medium transition-colors',
          value === 'femenina'
            ? 'bg-amber-500 text-slate-950 hover:bg-amber-500 shadow-xs'
            : 'text-muted-foreground hover:text-foreground hover:bg-transparent',
        )}
      >
        Femenina
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => onChange('masculina')}
        aria-pressed={value === 'masculina'}
        className={cn(
          'h-7 px-2.5 text-xs rounded-full font-medium transition-colors',
          value === 'masculina'
            ? 'bg-amber-500 text-slate-950 hover:bg-amber-500 shadow-xs'
            : 'text-muted-foreground hover:text-foreground hover:bg-transparent',
        )}
      >
        Masculina
      </Button>
    </div>
  )
}
