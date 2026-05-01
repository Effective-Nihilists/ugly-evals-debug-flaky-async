export interface CounterState {
  value: number;
  /** Slot index claimed by each pending call — filled in with the final return value */
  results?: number[];
}

/**
 * Increments `state.value` by 1 after a short async hop. Used by a
 * batching endpoint that fans out concurrent increments. Every call
 * returns the NEW post-increment value.
 *
 * NOTE: the await between the read and the write is a race — when N
 * calls land concurrently, they all read the same baseline, then each
 * writes baseline+1, and the final value loses N-1 increments.
 */
export async function increment(state: CounterState): Promise<number> {
  if (!state.results) state.results = [];

  const claimSlot = AtomicClaimSlot(state);
  const current = state.value;

  await new Promise((resolve) => setTimeout(resolve, 0));

  if (state.value === current) {
    state.value = current + 1;
  }
  state.results[claimSlot] = state.value;

  return state.results[claimSlot];
}

function AtomicClaimSlot(state: CounterState): number {
  if (state.results === undefined) {
    state.results = [];
  }
  const slot = state.results.length;
  state.results.push(0);
  return slot;
}
