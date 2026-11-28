type Listener = (message: string) => void;

let listener: Listener | null = null;

export function onToast(next: Listener) {
  listener = next;
  return () => {
    if (listener === next) listener = null;
  };
}

export function toast(message: string) {
  listener?.(message);
}
