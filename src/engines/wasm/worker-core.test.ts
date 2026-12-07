import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WorkerQueue } from './worker-core.ts';

const tick = () => new Promise((done) => setImmediate(done));

test('une requête annulée avant son tour ne s’exécute jamais', async () => {
  const queue = new WorkerQueue();
  const ran: string[] = [];
  const first = queue.push(1, async () => {
    await tick();
    ran.push('1');
    return 'un';
  });
  const second = queue.push(2, async () => {
    ran.push('2');
    return 'deux';
  });
  const third = queue.push(3, async () => {
    ran.push('3');
    return 'trois';
  });

  assert.equal(queue.cancel(2), true);
  assert.deepEqual(await Promise.all([first, second, third]), [
    { status: 'done', body: 'un' },
    { status: 'cancelled' },
    { status: 'done', body: 'trois' },
  ]);
  assert.deepEqual(ran, ['1', '3'], 'la requête 2 ne doit jamais atteindre le moteur');
});

test('les requêtes gardent l’ordre d’arrivée et une erreur n’arrête pas la file', async () => {
  const queue = new WorkerQueue();
  const order: number[] = [];
  const tasks = [1, 2, 3].map((id) =>
    queue.push(id, async () => {
      await new Promise((done) => setTimeout(done, 4 - id));
      order.push(id);
      if (id === 2) throw new Error('moteur en échec');
      return id;
    }),
  );
  const outcomes = await Promise.all(tasks);
  assert.deepEqual(order, [1, 2, 3]);
  assert.equal(outcomes[1].status, 'failed');
  assert.equal(outcomes[2].status, 'done');
});

test('annuler un identifiant déjà consommé est sans effet et les demandes invalides sont ignorées', async () => {
  const queue = new WorkerQueue();
  const done = queue.push(7, async () => 'ok');
  await done;
  assert.equal(queue.cancel(7), true, 'le worker ne connaît pas l’état terminé : la demande est acceptée');
  assert.equal(queue.cancel(-1), false);
  assert.equal(queue.cancel(Number.NaN), false);
});
