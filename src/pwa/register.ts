import { registerSW } from 'virtual:pwa-register';

let registered = false

export function registerAlertaVivaSW(): void {
  if (registered || !('serviceWorker' in navigator)) return
  registered = true

  registerSW({
    immediate: true,
    onRegisterError(error) {
      console.warn('[AlertaViva PWA] Error al registrar SW:', error);
    },
  });
}
