/**
 * Bridge between plain modules (templates, event handlers) and the Vue components that show feedback.
 * ToastHost and ConfirmHost register themselves here when they mount.
 */
export type ToastKind = 'success' | 'error' | 'info' | 'warning';

export interface ConfirmRequest {
  title: string;
  message: string;
  confirmLabel: string;
  resolve: (answer: boolean) => void;
}

let showToast: ((kind: ToastKind, title: string, content: string) => void) | null = null;
let showConfirm: ((request: ConfirmRequest) => void) | null = null;

export function registerToast(handler: typeof showToast): void {
  showToast = handler;
}

export function registerConfirm(handler: typeof showConfirm): void {
  showConfirm = handler;
}

/** Shows a Syncfusion Toast at the bottom right of the page. `content` is plain text. */
export function notify(kind: ToastKind, title: string, content: string): void {
  if (showToast) {
    showToast(kind, title, content);
  }
}

/** Opens the confirmation dialog. Resolves true when the user confirms. */
export function confirmDialog(title: string, message: string, confirmLabel: string): Promise<boolean> {
  return new Promise<boolean>((resolve: (answer: boolean) => void) => {
    if (showConfirm) {
      showConfirm({ title, message, confirmLabel, resolve });
    } else {
      resolve(false);
    }
  });
}

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c: string) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' } as { [k: string]: string })[c]);
}
