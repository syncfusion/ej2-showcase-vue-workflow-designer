import { onBeforeUnmount, onMounted } from 'vue';

export type Mode = 'home' | 'build' | 'monitor';

/** The route decides the page mode; the styles use it to show the gallery, the designer or the monitor. */
export function useModeClass(mode: Mode): void {
  onMounted(() => {
    document.body.classList.remove('mode-home', 'mode-build', 'mode-monitor');
    document.body.classList.add('mode-' + mode);
  });
  onBeforeUnmount(() => document.body.classList.remove('mode-' + mode));
}
