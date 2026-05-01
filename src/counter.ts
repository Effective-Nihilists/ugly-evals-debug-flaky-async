export interface CounterState {
  value: number;
}

const locks = new WeakMap<CounterState, Promise<unknown>>();

export async function increment(state: CounterState): Promise<number> {
  const prev = locks.get(state) ?? Promise.resolve();
  const next = prev.then(async () => {
    const current = state.value;
    await new Promise((resolve) => setTimeout(resolve, 0));
    state.value = current + 1;
    return state.value;
  });
  locks.set(
    state,
    next.catch(() => {}),
  );
  return next;
}
