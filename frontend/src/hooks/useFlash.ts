import { useCallback, useState } from 'react';

export type FlashMessage = {
  type: 'success' | 'error';
  text: string;
};

export function useFlash() {
  const [flash, setFlash] = useState<FlashMessage | null>(null);

  const showFlash = useCallback((type: FlashMessage['type'], text: string) => {
    setFlash({ type, text });
    window.setTimeout(() => setFlash(null), 3200);
  }, []);

  return { flash, showFlash };
}
