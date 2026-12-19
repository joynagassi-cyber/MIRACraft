import { parseEngineDescriptor, parseGatewayResponse, type EngineDescriptor, type GatewayRequest, type GatewayResponse } from '../contract.ts';
import { parseFontManifest, type FontManifest } from './font-manifest.ts';
import type { WorkerOperation, WorkerRequest, WorkerResponse } from './protocol.ts';

export interface WorkerLike {
  postMessage(message: WorkerRequest): void;
  addEventListener(type: 'message', listener: (event: { data: WorkerResponse }) => void): void;
  removeEventListener(type: 'message', listener: (event: { data: WorkerResponse }) => void): void;
  terminate(): void;
}

export class EngineTimeoutError extends Error {}

interface Pending {
  resolve: (response: unknown) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

export class FigcraftWasmClient {
  private nextId = 1;
  private readonly pending = new Map<number, Pending>();
  private readonly worker: WorkerLike;
  private readonly timeoutMs: number;

  constructor(worker: WorkerLike, timeoutMs = 30_000) {
    this.worker = worker;
    this.timeoutMs = timeoutMs;
    this.worker.addEventListener('message', this.onMessage);
    // Un worker dont le module ne charge pas émet `error` et ne répondra jamais : sans ce canal,
    // l'appelant attendrait le délai complet avant d'apprendre que le moteur est absent.
    const channel = worker as unknown as { onerror?: (event: { message?: string }) => void };
    channel.onerror = (event) => this.failAll(`moteur WASM indisponible : ${event?.message || 'chargement du worker refusé'}`);
  }

  async request(body: GatewayRequest, timeoutMs = this.timeoutMs): Promise<GatewayResponse> {
    return parseGatewayResponse(await this.send('handle', body, timeoutMs));
  }

  async describe(timeoutMs = this.timeoutMs): Promise<EngineDescriptor> {
    return parseEngineDescriptor(await this.send('describe', undefined, timeoutMs));
  }

  async fontFamilies(timeoutMs = this.timeoutMs): Promise<string[]> {
    const families = await this.send('fonts', undefined, timeoutMs);
    if (!Array.isArray(families)) throw new Error('liste de polices invalide');
    return families.map(String);
  }

  async fontManifest(timeoutMs = this.timeoutMs): Promise<FontManifest> {
    return parseFontManifest(await this.send('fontsManifest', undefined, timeoutMs));
  }

  private send(operation: WorkerOperation, body: unknown, timeoutMs: number): Promise<unknown> {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        // Le message est déjà dans la file du worker : sans cette annulation, la
        // commande s'exécuterait après le rejet et muterait le document en silence.
        this.worker.postMessage({ id: this.nextId++, operation: 'cancel', body: { target: id } });
        reject(new EngineTimeoutError(`pas de réponse du moteur après ${timeoutMs} ms`));
      }, timeoutMs);
      this.pending.set(id, {
        resolve: (response) => resolve(response),
        reject,
        timer,
      });
      this.worker.postMessage({ id, operation, body });
    });
  }

  private failAll(message: string): void {
    for (const entry of this.pending.values()) {
      clearTimeout(entry.timer);
      entry.reject(new Error(message));
    }
    this.pending.clear();
  }

  dispose(): void {
    for (const [id, entry] of this.pending) {
      clearTimeout(entry.timer);
      entry.reject(new Error(`client fermé avant la réponse ${id}`));
    }
    this.pending.clear();
    this.worker.removeEventListener('message', this.onMessage);
    this.worker.terminate();
  }

  private readonly onMessage = (event: { data: WorkerResponse }) => {
    const message = event.data;
    const entry = this.pending.get(message.id);
    if (!entry) return;
    this.pending.delete(message.id);
    clearTimeout(entry.timer);
    if (!message.ok) {
      entry.reject(new Error(message.error));
      return;
    }
    entry.resolve(message.body);
  };
}

export function createFigcraftWorker(): Worker {
  return new Worker(new URL('./figcraft.worker.ts', import.meta.url), { type: 'module' });
}
