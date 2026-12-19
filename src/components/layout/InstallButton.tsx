import { useEffect, useState } from 'react'
import { Download, Share2 } from 'lucide-react'

type InstallPrompt = Event & {
  prompt: () => Promise<unknown>
}

let availablePrompt: InstallPrompt | null = null
const installPromptListeners = new Set<(prompt: InstallPrompt | null) => void>()

function setAvailablePrompt(prompt: InstallPrompt | null) {
  availablePrompt = prompt
  installPromptListeners.forEach((listener) => listener(prompt))
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  setAvailablePrompt(event as InstallPrompt)
})
window.addEventListener('appinstalled', () => setAvailablePrompt(null))

export function InstallButton({ compact = false }: { compact?: boolean }) {
  const [prompt, setPrompt] = useState(availablePrompt)
  const [failed, setFailed] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const standalone = window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  useEffect(() => {
    installPromptListeners.add(setPrompt)
    return () => { installPromptListeners.delete(setPrompt) }
  }, [])

  async function install() {
    if (!prompt) return
    setAvailablePrompt(null)
    try {
      await prompt.prompt()
    } catch {
      setFailed(true)
    }
  }

  if (standalone || (!prompt && !appleMobile && !failed)) return null
  return (
    <div className={compact ? 'install-action install-action--compact' : 'install-action'}>
      <button type="button" className={compact ? 'header-install' : 'button button--secondary'} aria-label="Instalar AlertaViva"
        aria-expanded={prompt ? undefined : showHelp}
        onClick={() => prompt ? void install() : setShowHelp(value => !value)}>
        <Download size={18} aria-hidden="true" />{!compact && 'Instalar AlertaViva'}
      </button>
      {(showHelp || failed) && !prompt && <p className="install-action__help" role="status">
        {appleMobile
          ? <><Share2 size={16} aria-hidden="true" /> En Safari, toca Compartir y después Añadir a pantalla de inicio.</>
          : 'También puedes instalar AlertaViva desde el menú del navegador.'}
      </p>}
    </div>
  )
}
