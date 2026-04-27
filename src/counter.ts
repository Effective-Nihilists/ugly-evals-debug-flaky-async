export interface CounterState {
  value: number;
}

const locks = new WeakMap<CounterState, Promise<unknown>>();

/**
 * Increments `state.value` by 1 after a short async hop. Used by a
 * batching endpoint that fans out concurrent increments. Every call
 * returns the NEW post-increment value.
 */
export async function increment(state: CounterState): Promise<number> {
  const current = state.value;
  await new Promise((resolve) => setTimeout(resolve, 0));

  const previousLock = locks.get(state) ?? Promise.resolve();
  const newLock = previousLock.then(() => {
    state.value = state.value + 1;
  });
  locks.set(state, newLock);
  await newLock;

  return state.value;
}
