/** A number that changes with every scroll step, shared without re-rendering anything. */
export interface Signal {
  get: () => number
  set: (value: number) => void
  /** Returns the function that stops listening */
  onChange: (listener: () => void) => () => void
}

export function createSignal(value: number): Signal {
  const listeners = new Set<() => void>()
  return {
    get: () => value,
    set: (next) => {
      if (next === value) return
      value = next
      listeners.forEach((listener) => listener())
    },
    onChange: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}
