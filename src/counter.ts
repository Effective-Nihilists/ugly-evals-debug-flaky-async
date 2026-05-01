export interface CounterState {
  value: number;
}

export async function increment(state: CounterState): Promise<number> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  state.value += 1;
  return state.value;
}
