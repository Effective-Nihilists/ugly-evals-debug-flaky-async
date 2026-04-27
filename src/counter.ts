export interface CounterState {
  value: number;
}

let mutex: Promise<void> = Promise.resolve();

export async function increment(state: CounterState): Promise<number> {
  const release = await mutex.then(() => {
    const previous = state.value;
    state.value = previous + 1;
    return previous;
  });
  return release + 1;
}