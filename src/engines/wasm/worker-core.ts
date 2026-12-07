/** File d'exécution du worker, isolée du `self` global pour être testable sous Node. */
export type TaskOutcome =
  | { status: 'done'; body: unknown }
  | { status: 'cancelled' }
  | { status: 'failed'; error: string };

const MAX_CANCELLED_MEMORY = 64;

export class WorkerQueue {
  private tail: Promise<void> = Promise.resolve();
  private readonly cancelled = new Set<number>();

  /** `false` si la demande est ignorée (identifiant hors file). */
  cancel(id: number): boolean {
    if (!Number.isInteger(id) || id < 0) return false;
    this.cancelled.add(id);
    if (this.cancelled.size > MAX_CANCELLED_MEMORY) {
      const oldest = this.cancelled.values().next();
      if (!oldest.done) this.cancelled.delete(oldest.value);
    }
    return true;
  }

  push(id: number, run: () => Promise<unknown>): Promise<TaskOutcome> {
    const task = this.tail.then(async (): Promise<TaskOutcome> => {
      if (this.cancelled.delete(id)) return { status: 'cancelled' };
      try {
        return { status: 'done', body: await run() };
      } catch (error) {
        return { status: 'failed', error: error instanceof Error ? error.message : String(error) };
      }
    });
    this.tail = task.then(
      () => undefined,
      () => undefined,
    );
    return task;
  }
}
