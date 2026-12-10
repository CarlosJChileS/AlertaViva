import { useEffect, useState } from 'react'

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

export function InstallButton() {
  const [prompt, setPrompt] = useState(availablePrompt)
  const [failed, setFailed] = useState(false)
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

  if (failed) return <span className="field__hint" role="status">También puedes instalar AlertaViva desde el menú del navegador.</span>
  if (!prompt) return null
  return <button type="button" className="button button--secondary" onClick={() => void install()}>Instalar AlertaViva</button>
}
