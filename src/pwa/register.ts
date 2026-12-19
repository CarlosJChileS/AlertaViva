import { registerSW } from 'virtual:pwa-register';

let registered = false

export function registerAlertaVivaSW(): void {
  if (registered || !('serviceWorker' in navigator)) return
  registered = true

  registerSW({
    immediate: true,
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      const updateWhenOnline = () => {
        if (navigator.onLine && !document.hidden) void registration.update().catch(() => {});
      };
      window.setInterval(updateWhenOnline, 60 * 60_000);
      window.addEventListener('online', updateWhenOnline);
    },
    onRegisterError(error) {
      console.warn('[AlertaViva PWA] Error al registrar SW:', error);
    },
  });
}
