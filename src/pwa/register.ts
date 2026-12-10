import { registerSW } from 'virtual:pwa-register';

/**
 * Registra el Service Worker de vite-plugin-pwa (autoUpdate).
 * Llamar una vez desde App (useEffect) o desde main.tsx antes del render.
 */
export function registerAlertaVivaSW(): void {
  if (typeof window === 'undefined') return;

  registerSW({
    immediate: true,
    onRegisteredSW(swUrl, registration) {
      if (import.meta.env.DEV) {
        console.info('[AlertaViva PWA] SW registrado:', swUrl, registration?.scope);
      }
    },
    onRegisterError(error) {
      console.warn('[AlertaViva PWA] Error al registrar SW:', error);
    },
  });
}
