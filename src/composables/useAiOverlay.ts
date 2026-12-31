import { onBeforeUnmount, Ref, watch } from 'vue';
import { AiAssistOverlay } from '../services/ai-overlay';

/**
 * Dims the page while the designer's built-in AI Assist panel is open. `ready` becomes true once the designer has been
 * created, because the overlay observes the designer's own DOM. The page behind the panel is made inert.
 */
export function useAiOverlay(enabled: boolean, ready: Ref<boolean>, getRoot: () => HTMLElement | null): void {
  let overlay: AiAssistOverlay | null = null;
  const dispose = (): void => {
    if (overlay) { overlay.dispose(); }
    overlay = null;
  };
  watch(ready, (isReady: boolean) => {
    dispose();
    const root = enabled && isReady ? getRoot() : null;
    const studio = document.querySelector('.studio') as HTMLElement | null;
    if (!root || !studio) { return; }
    const background = [document.querySelector('.app-header'), document.querySelector('.app-main'), document.querySelector('.actionbar')]
      .filter((n): n is HTMLElement => !!n);
    overlay = new AiAssistOverlay(root, studio, background);
  }, { flush: 'post' });
  onBeforeUnmount(dispose);
}
