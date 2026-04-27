export interface CounterState {
  value: number;
}

// Serializes concurrent increments per state object so the async hop
// between read and write doesn't cause lost updates.
const mutexes = new WeakMap<CounterState, Promise<unknown>>();

export async function increment(state: CounterState): Promise<number> {
  const prev = mutexes.get(state) ?? Promise.resolve();
  let release!: () => void;
  mutexes.set(state, new Promise<void>((r) => { release = r; }));

  await prev;
  const current = state.value;
  await new Promise((resolve) => setTimeout(resolve, 0));
  state.value = current + 1;
  release();
  return state.value;
}
