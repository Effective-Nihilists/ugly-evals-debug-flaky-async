export interface CounterState {
  value: number;
}

const waitQueue = new WeakMap<object, Promise<void>>();

export async function increment(state: CounterState): Promise<number> {
  const key = state as unknown as object;
  const prior = (await waitQueue.get(key)) ?? Promise.resolve();
  let unlock: () => void;
  const latest = new Promise<void>((resolve) => { unlock = resolve; });
  waitQueue.set(key, latest);
  await prior;
  state.value++;
  const result = state.value;
  unlock!();
  return result;
}
