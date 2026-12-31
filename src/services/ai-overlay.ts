/**
 * Dims the page while the built-in AI Assist panel is open, keeps keyboard focus inside the panel, and closes it on
 * Esc or a click on the overlay. It only watches the panel and uses its own Close button: AI Assist's prompts,
 * answers, questions and workflow generation are untouched.
 */
export class AiAssistOverlay {
    private readonly overlay: HTMLElement;
    private readonly observer: MutationObserver;
    private readonly onKey: (e: KeyboardEvent) => void;
    private open: boolean = false;
    private returnFocus: HTMLElement | null = null;

    constructor(private readonly root: HTMLElement, container: HTMLElement, private readonly background: HTMLElement[]) {
        this.overlay = document.createElement('div');
        this.overlay.className = 'ai-overlay';
        this.overlay.setAttribute('aria-hidden', 'true');
        this.overlay.addEventListener('click', () => this.close());
        // Inside the designer's own layer, so the panel (in the same layer) stays above it.
        container.appendChild(this.overlay);
        this.observer = new MutationObserver(() => this.sync());
        this.observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'class'] });
        this.onKey = (e: KeyboardEvent): void => this.keydown(e);
        document.addEventListener('keydown', this.onKey, true);
    }

    /**
     * The installed AI AssistView renders its messages in `.e-assist-thread-column` and shows reply text as plain text.
     * The designer's AI Assist looks for an older container to place its follow-up question card in, and sends its
     * "thinking" status as HTML, so the questions were never shown and the markup appeared as text. This attaches the
     * question card to the thread column and sends the status as text; the view's own loading indicator animates it.
     */
    private adapt(): void {
        const host: any = this.root.closest('.e-workflow-designer') || this.root;
        const designer: any = (host.ej2_instances && host.ej2_instances[0]) || (this.root as any).ej2_instances?.[0];
        const controller: any = designer && designer.aiAssistController;
        if (!controller || controller.__adapted) {
            return;
        }
        controller.__adapted = true;
        const ensure = controller.ensureQuestionHost;
        controller.ensureQuestionHost = function (): HTMLElement | null {
            const questions: HTMLElement | null = ensure.call(this);
            const column: HTMLElement | null = this.view ? this.view.querySelector('.e-assist-thread-column') : null;
            // Before the thread's spacer (the space the view keeps below the newest prompt), directly after the messages.
            const spacer: HTMLElement | null = column ? column.querySelector('.e-assist-thread-spacer') : null;
            if (questions && column && spacer && questions.nextElementSibling !== spacer) {
                column.insertBefore(questions, spacer);
            }
            return questions && questions.isConnected ? questions : null;
        };
        // A new, temporary or different chat starts clean: drop the question card (or error) left from the previous one.
        const clear = (): void => {
            const questions: HTMLElement | null = controller.questionHost;
            if (controller.conversation || (questions && questions.childElementCount)) {
                controller.resetConversation(false);
            }
        };
        if (controller.assistView && controller.assistView.addEventListener) {
            ['conversationCreated', 'conversationSelected', 'conversationDeleted'].forEach((name: string) => controller.assistView.addEventListener(name, clear));
        }
        // The temporary-chat toggle raises no conversation event, so watch its button.
        if (controller.view) {
            controller.view.addEventListener('click', (e: Event): void => {
                if ((e.target as HTMLElement).closest('[data-assist-action="temporary"]')) { window.setTimeout(clear, 0); }
            });
        }
        const add = controller.safeAddPromptResponse;
        controller.safeAddPromptResponse = function (response: string, isFinal: boolean): void {
            const text: string = typeof response === 'string' && response.indexOf('<span class="e-wf-ai-thinking">') === 0
                ? response.replace(/<[^>]*>/g, '') + '…' : response;
            add.call(this, text, isFinal);
        };
    }

    private panel(): HTMLElement | null {
        return this.root.querySelector('.e-workflow-ai-assist-host');
    }

    /** Open when the panel exists and neither it nor its AI AssistView is hidden. */
    public isOpen(): boolean {
        const panel: HTMLElement | null = this.panel();
        if (!panel || panel.style.display === 'none') {
            return false;
        }
        const view: HTMLElement | null = panel.querySelector('.e-aiassistview');
        return !(view && view.style.display === 'none') && !!panel.firstElementChild;
    }

    public sync(): void {
        const open: boolean = this.isOpen();
        if (open === this.open) {
            return;
        }
        this.open = open;
        document.body.classList.toggle('ai-open', open);
        this.background.forEach((node: HTMLElement) => {
            if (open) { node.setAttribute('inert', ''); } else { node.removeAttribute('inert'); }
        });
        const panel: HTMLElement | null = this.panel();
        if (open && panel) {
            this.adapt();
            panel.setAttribute('role', 'dialog');
            panel.setAttribute('aria-modal', 'true');
            panel.setAttribute('aria-label', 'AI Assist');
            this.returnFocus = document.activeElement as HTMLElement;
            const prompt: HTMLElement | null = panel.querySelector('textarea, [contenteditable="true"], .e-assist-textarea');
            (prompt || this.focusables()[0] || panel).focus();
        } else if (!open) {
            const fab: HTMLElement | null = this.root.querySelector('.e-wf-ai-assist-toggle');
            (fab || this.returnFocus || document.body).focus();
        }
    }

    private focusables(): HTMLElement[] {
        const panel: HTMLElement | null = this.panel();
        if (!panel) {
            return [];
        }
        return Array.prototype.filter.call(panel.querySelectorAll('button, [href], input, textarea, select, [contenteditable="true"], [tabindex]:not([tabindex="-1"])'),
            (n: HTMLElement) => !(n as HTMLButtonElement).disabled && n.getAttribute('aria-hidden') !== 'true' && n.offsetParent !== null || n === document.activeElement) as HTMLElement[];
    }

    private keydown(e: KeyboardEvent): void {
        if (!this.open) {
            return;
        }
        if (e.key === 'Escape') {
            e.preventDefault();
            this.close();
            return;
        }
        if (e.key !== 'Tab') {
            return;
        }
        const items: HTMLElement[] = this.focusables();
        const panel: HTMLElement | null = this.panel();
        if (!items.length || !panel) {
            e.preventDefault();
            return;
        }
        const first: HTMLElement = items[0];
        const last: HTMLElement = items[items.length - 1];
        const inside: boolean = panel.contains(document.activeElement);
        if (e.shiftKey && (document.activeElement === first || !inside)) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
            e.preventDefault();
            first.focus();
        }
    }

    /** Closes through the panel's own Close button, so AI Assist keeps its normal state. */
    public close(): void {
        const panel: HTMLElement | null = this.panel();
        const close: HTMLElement | null = panel ? panel.querySelector('.e-wf-ai-assist-close') : null;
        if (close) {
            close.click();
        }
        this.sync();
    }

    public dispose(): void {
        this.observer.disconnect();
        document.removeEventListener('keydown', this.onKey, true);
        this.overlay.remove();
        this.background.forEach((node: HTMLElement) => node.removeAttribute('inert'));
        document.body.classList.remove('ai-open');
    }
}
