import { useCallback, useEffect, useRef, useState } from 'react';

export type CopyStatus = 'idle' | 'copied' | 'error';

export function useCopyStatus() {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const copy = useCallback(
    async (
      text: string,
      onSuccess?: () => void,
      onReset?: () => void,
      onError?: () => void,
    ) => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      try {
        await navigator.clipboard.writeText(text);
        setStatus('copied');
        onSuccess?.();
        timerRef.current = window.setTimeout(() => {
          setStatus('idle');
          onReset?.();
        }, 1800);
      } catch {
        setStatus('error');
        onError?.();
        timerRef.current = window.setTimeout(() => {
          setStatus('idle');
        }, 2400);
      }
    },
    [],
  );

  return { status, copy };
}
