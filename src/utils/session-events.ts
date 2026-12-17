const listeners = new Set<(token: string) => void>();
export const sessionEvents = {
  invalidate(token: string) {
    for (const fn of listeners) fn(token);
  },
  subscribe(fn: (token: string) => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};
