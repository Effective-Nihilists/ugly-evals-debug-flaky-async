export interface CounterState {
  value: number;
}

let tail: Promise<void> = Promise.resolve();

export async function increment(state: CounterState): Promise<number> {
  const prev = tail;
  let unlock: () => void;
  const wait = new Promise<void>((r) => { unlock = r; });
  tail = wait;

  await prev;

  const current = state.value;
  await new Promise((r) => setTimeout(r, 0));
  state.value = current + 1;
  const result = state.value;

  unlock!();
  return result;
}