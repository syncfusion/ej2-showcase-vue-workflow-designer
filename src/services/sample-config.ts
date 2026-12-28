/**
 * Settings the sample browser and the showcase fill in when they are hosted.
 *
 * Both values can be overridden at build time without editing source:
 *   BACKEND_BASE_URL=https://example.com/api  AI_ASSIST_URL=https://example.com/ai  npm run build
 */
declare const __BACKEND_BASE_URL__: string | undefined;
declare const __AI_ASSIST_URL__: string | undefined;

/** The AI server used by AI Assist and by every AI step in the showcase. */
export const AI_SERVER_URL: string = 'https://ai-sbservice.syncfusion.com/api/workflow-designer';

/** The hosted API, used whenever the page is not served from the local machine. */
const DEPLOYED_BACKEND_URL: string = 'https://ej2services.syncfusion.com/vue/development';
const LOCAL_BACKEND_URL: string = 'http://localhost:62870';

/** Local pages talk to the locally running API; any other host talks to the deployed one. */
function defaultBackendUrl(): string {
    const host: string = typeof window !== 'undefined' ? window.location.hostname : '';
    return host === 'localhost' || host === '127.0.0.1' || host === '[::1]' ? LOCAL_BACKEND_URL : DEPLOYED_BACKEND_URL;
}

export const SAMPLE_CONFIG: {
    /** URL of the AI service that answers AI Assist requests. */
    aiAssistUrl: string;
    /**
     * Base URL of the ASP.NET Core backend used by the showcase's inventory and support-ticket templates.
     * This is the only place the address is set. It is the local API (http://localhost:62870) when the page runs on localhost, and
     * https://ej2services.syncfusion.com/vue/development when it is hosted. BACKEND_BASE_URL overrides both.
     */
    backendBaseUrl: string;
} = {
    aiAssistUrl: (typeof __AI_ASSIST_URL__ !== 'undefined' && __AI_ASSIST_URL__) || AI_SERVER_URL,
    backendBaseUrl: (typeof __BACKEND_BASE_URL__ !== 'undefined' && __BACKEND_BASE_URL__) || defaultBackendUrl()
};
