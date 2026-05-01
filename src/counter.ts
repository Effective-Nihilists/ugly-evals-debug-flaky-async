export interface CounterState {
  value: number;
}

let queue = Promise.resolve();

export async function increment(state: CounterState): Promise<number> {
  queue = queue.then(() => {
    state.value += 1;
    return state.value;
  });
  return queue;
}
