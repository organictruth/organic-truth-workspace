import { useSyncExternalStore } from 'react';

let visible = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function markMeaningfulMoment(): void {
  visible = true;
  emit();
}

export function usePushPrompt(): { visible: boolean } {
  const current = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => visible,
    () => false,
  );
  return { visible: current };
}
