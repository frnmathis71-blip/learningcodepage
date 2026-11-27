/**
 * Côté site : pilote l'iframe d'exécution isolée (public/sandbox/).
 *
 * Commun à tous les langages qui produisent du JavaScript. L'iframe est créée
 * une fois puis réutilisée ; si elle ne répond plus (cas extrême), elle est
 * détruite et recréée : c'est le « chien de garde » côté page.
 */
import type { LogEntry, RunResult, TestResult } from '../core/types';

interface Pending {
  logs: LogEntry[];
  resolve: (r: RunResult) => void;
  startedAt: number;
  watchdog: number;
}

type SandboxMessage =
  | { type: 'ready' }
  | { type: 'log'; id: number; level: LogEntry['level']; text: string }
  | { type: 'done'; id: number; tests: TestResult[]; runtimeError?: string; timedOut: boolean };

const SANDBOX_URL = '/sandbox/index.html';

class SandboxHost {
  private iframe: HTMLIFrameElement | null = null;
  private ready: Promise<void> | null = null;
  private pending = new Map<number, Pending>();
  private nextId = 1;

  constructor() {
    window.addEventListener('message', (e: MessageEvent<SandboxMessage>) => this.onMessage(e));
  }

  private ensureIframe(): Promise<void> {
    if (this.ready) return this.ready;
    this.ready = new Promise((resolve) => {
      const iframe = document.createElement('iframe');
      // allow-scripts SANS allow-same-origin => origine opaque, isolation totale.
      iframe.setAttribute('sandbox', 'allow-scripts');
      iframe.setAttribute('aria-hidden', 'true');
      iframe.tabIndex = -1;
      iframe.title = 'Exécution isolée';
      iframe.style.display = 'none';
      iframe.src = SANDBOX_URL;
      this.onReady = resolve;
      document.body.appendChild(iframe);
      this.iframe = iframe;
    });
    return this.ready;
  }

  private onReady: (() => void) | null = null;

  private onMessage(e: MessageEvent<SandboxMessage>): void {
    // Sécurité : on n'écoute que NOTRE iframe.
    if (!this.iframe || e.source !== this.iframe.contentWindow) return;
    const msg = e.data;
    if (msg.type === 'ready') {
      this.onReady?.();
      return;
    }
    const p = this.pending.get(msg.id);
    if (!p) return;
    if (msg.type === 'log') {
      p.logs.push({ level: msg.level, text: msg.text });
    } else {
      this.finish(msg.id, {
        tests: msg.tests,
        runtimeError: msg.runtimeError,
        timedOut: msg.timedOut,
      });
    }
  }

  private finish(id: number, r: Pick<RunResult, 'tests' | 'runtimeError' | 'timedOut'>): void {
    const p = this.pending.get(id);
    if (!p) return;
    this.pending.delete(id);
    window.clearTimeout(p.watchdog);
    p.resolve({ ...r, logs: p.logs, durationMs: Math.round(performance.now() - p.startedAt) });
  }

  /** Détruit l'iframe (elle et son Worker meurent) ; une nouvelle sera créée. */
  private reset(): void {
    this.iframe?.remove();
    this.iframe = null;
    this.ready = null;
  }

  async execute(code: string, timeoutMs: number): Promise<RunResult> {
    await this.ensureIframe();
    const id = this.nextId++;
    return new Promise<RunResult>((resolve) => {
      const watchdog = window.setTimeout(() => {
        this.finish(id, { tests: [], timedOut: true });
        this.reset();
      }, timeoutMs + 2000);
      this.pending.set(id, { logs: [], resolve, startedAt: performance.now(), watchdog });
      this.iframe!.contentWindow!.postMessage({ type: 'run', id, code, timeoutMs }, '*');
    });
  }
}

let host: SandboxHost | null = null;

/** Exécute du JavaScript dans l'iframe isolée, avec un délai maximal. */
export function executeInSandbox(code: string, timeoutMs: number): Promise<RunResult> {
  host ??= new SandboxHost();
  return host.execute(code, timeoutMs);
}
