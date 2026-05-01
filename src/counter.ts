export interface CounterState {
  value: number;
}

/** Per-state-instance lock to serialize read-modify-write across the async hop. */
const locks = new WeakMap<CounterState, Promise<void>>();

/**
 * Increments `state.value` by 1 after a short async hop. Used by a
 * batching endpoint that fans out concurrent increments. Every call
 * returns the NEW post-increment value.
 */
export async function increment(state: CounterState): Promise<number> {
  let inner: () => void;
  const newLock = new Promise<void>((r) => { inner = r; });

  const prev = locks.get(state) ?? Promise.resolve();
  const lock = prev.then(() => newLock);
  locks.set(state, lock);

  await prev;

  const current = state.value;
  await new Promise((resolve) => setTimeout(resolve, 0));
  state.value = current + 1;
  inner!();

  return state.value;
}
