export interface CounterState {
  value: number;
}

let lock = Promise.resolve();

export async function increment(state: CounterState): Promise<number> {
  await lock;
  lock = new Promise((resolve) => { (lock as any)._resolve = resolve; });
  await new Promise((resolve) => setTimeout(resolve, 0));
  state.value += 1;
  const result = state.value;
  (lock as any)._resolve?.();
  return result;
}