export interface CounterState {
  value: number;
}

export async function increment(state: CounterState): Promise<number> {
  const next = state.value + 1;
  state.value = next;
  await new Promise((resolve) => setTimeout(resolve, 0));
  return next;
}
