import { useEffect, useRef, useState } from 'react'
import { Monitor, Moon, Sun } from 'lucide-react'

const choices = [
  { value: 'system', label: 'Sistema', Icon: Monitor },
  { value: 'light', label: 'Claro', Icon: Sun },
  { value: 'dark', label: 'Oscuro', Icon: Moon },
] as const
type Theme = typeof choices[number]['value']
const preferenceKey = 'alertaviva-theme'

function storedTheme(): Theme {
  try {
    const stored = localStorage.getItem(preferenceKey)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // Some browser modes disable local storage.
  }
  return 'system'
}

export function ThemeControl() {
  const [theme, setTheme] = useState(storedTheme)
  const menu = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    const system = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const resolved = theme === 'system' ? (system.matches ? 'dark' : 'light') : theme
      document.documentElement.dataset.theme = resolved
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#0b171d' : '#102c37')
    }
    const sync = (event: StorageEvent) => {
      if (event.key === preferenceKey || event.key === null) setTheme(storedTheme())
    }
    apply()
    system.addEventListener('change', apply)
    window.addEventListener('storage', sync)
    return () => {
      system.removeEventListener('change', apply)
      window.removeEventListener('storage', sync)
    }
  }, [theme])

  const ActiveIcon = choices.find(choice => choice.value === theme)?.Icon ?? Monitor
  return <details className="theme-control" ref={menu} onKeyDown={event => {
    if (event.key === 'Escape' && menu.current) {
      menu.current.open = false
      menu.current.querySelector('summary')?.focus()
    }
  }}>
    <summary aria-label="Tema de la aplicación" title="Tema de la aplicación"><ActiveIcon size={19} aria-hidden="true" /></summary>
    <div role="group" aria-label="Elegir tema">
      {choices.map(({ value, label, Icon }) => <button key={value} type="button" aria-pressed={theme === value} onClick={() => {
        setTheme(value)
        try { localStorage.setItem(preferenceKey, value) } catch { /* Aplica en esta sesión. */ }
        if (menu.current) {
          menu.current.open = false
          menu.current.querySelector('summary')?.focus()
        }
      }}><Icon size={17} aria-hidden="true" />{label}</button>)}
    </div>
  </details>
}
