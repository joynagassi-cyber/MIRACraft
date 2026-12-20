import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildOkResponse, parseGatewayRequest } from '../contract.ts';
import { EngineTimeoutError, FigcraftWasmClient, type WorkerLike } from './client.ts';
import type { WorkerRequest, WorkerResponse } from './protocol.ts';

// `Worker` n'existe pas sous Node : ce double implémente exactement l'interface
// utilisée par le client. Le chemin réel est couvert par le smoke Chromium.
class TestWorker implements WorkerLike {
  readonly received: WorkerRequest[] = [];
  private listeners = new Set<(event: { data: WorkerResponse }) => void>();
  terminated = false;

  postMessage(message: WorkerRequest): void {
    this.received.push(message);
  }

  addEventListener(_type: 'message', listener: (event: { data: WorkerResponse }) => void): void {
    this.listeners.add(listener);
  }

  removeEventListener(_type: 'message', listener: (event: { data: WorkerResponse }) => void): void {
    this.listeners.delete(listener);
  }

  terminate(): void {
    this.terminated = true;
  }

  emit(message: WorkerResponse): void {
    for (const listener of this.listeners) listener({ data: message });
  }

  onerror?: (event: { message?: string }) => void;

  crash(message: string): void {
    this.onerror?.({ message });
  }
}

const request = parseGatewayRequest({
  contractVersion: '1.0.0',
  requestId: 'req_001',
  engine: 'figcraft',
  operation: 'inspect_document',
  documentId: 'doc_a',
  payload: { view: 'summary' },
});

describe('FigcraftWasmClient', () => {
  it('corrèle chaque réponse à sa requête, dans l’ordre d’envoi', async () => {
    const worker = new TestWorker();
    const client = new FigcraftWasmClient(worker, 1000);

    const first = client.request(request);
    const second = client.request({ ...request, requestId: 'req_002' });
    const [a, b] = worker.received;
    assert.equal(a.operation, 'handle');
    assert.notEqual(a.id, b.id);

    worker.emit({ id: b.id, ok: true, body: buildOkResponse({ ...request, requestId: 'req_002' }, { title: 'B' }) });
    worker.emit({ id: a.id, ok: true, body: buildOkResponse(request, { title: 'A' }) });

    assert.equal((await first).status, 'ok');
    assert.equal((await second).status, 'ok');
    client.dispose();
    assert.equal(worker.terminated, true);
  });

  it('rejette une réponse hors contrat', async () => {
    const worker = new TestWorker();
    const client = new FigcraftWasmClient(worker, 1000);
    const pending = client.request(request);
    worker.emit({ id: worker.received[0].id, ok: true, body: { status: 'ok' } });
    await assert.rejects(pending);
    client.dispose();
  });

  it('remonte l’erreur du worker', async () => {
    const worker = new TestWorker();
    const client = new FigcraftWasmClient(worker, 1000);
    const pending = client.request(request);
    worker.emit({ id: worker.received[0].id, ok: false, error: 'module wasm indisponible' });
    await assert.rejects(pending, /indisponible/);
    client.dispose();
  });

  it('échoue proprement au-delà du délai et annule la requête côté worker', async () => {
    const worker = new TestWorker();
    const client = new FigcraftWasmClient(worker, 20);
    await assert.rejects(client.request(request), EngineTimeoutError);

    const cancel = worker.received.find((message) => message.operation === 'cancel');
    assert.ok(cancel, 'un message cancel doit suivre le timeout');
    assert.deepEqual(cancel.body, { target: worker.received[0].id }, 'l’annulation doit cibler la requête expirée');
    client.dispose();
  });

  it('demande le descripteur et les polices au worker', async () => {
    const worker = new TestWorker();
    const client = new FigcraftWasmClient(worker, 1000);
    const descriptor = client.describe();
    const families = client.fontFamilies();
    const [describeMessage, fontsMessage] = worker.received;
    assert.equal(describeMessage.operation, 'describe');
    assert.equal(fontsMessage.operation, 'fonts');

    worker.emit({
      id: describeMessage.id,
      ok: true,
      body: {
        contractVersion: '1.0.0',
        engine: 'figcraft',
        engineVersion: '0.19.0',
        commit: '113ad665e38b',
        documentTypes: ['figcraft.composition'],
        formats: { export: ['png', 'svg', 'pdf', 'figcraft'], import: ['png', 'svg', 'figcraft'] },
        limits: { maxDocumentBytes: 268435456, maxPreviewEdge: 4096, maxCommandsPerBatch: 500 },
        capabilities: [{ id: 'node.create', risk: 'low', undoable: true, version: 1 }],
      },
    });
    worker.emit({ id: fontsMessage.id, ok: true, body: ['DejaVu Sans'] });

    assert.equal((await descriptor).capabilities[0].id, 'node.create');
    assert.deepEqual(await families, ['DejaVu Sans']);
    client.dispose();
  });
});

describe('canal d’erreur du worker', () => {
  it('un worker qui ne charge pas échoue sans attendre le délai', async () => {
    const worker = new TestWorker();
    const client = new FigcraftWasmClient(worker, 60_000);
    const started = Date.now();
    const pending = client.request(request);
    worker.crash('Failed to load module script');
    await assert.rejects(pending, (error: Error) => {
      assert.match(error.message, /moteur WASM indisponible/);
      assert.doesNotMatch(error.message, /pas de réponse/);
      return true;
    });
    assert.ok(Date.now() - started < 1_000, 'le rejet doit être immédiat');
    client.dispose();
  });

});
