import { useCallback, useState } from 'react';

function generateKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `disc-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function useIdempotencyKey() {
  const [key, setKey] = useState(generateKey);
  const rotateKey = useCallback(() => {
    setKey(generateKey());
  }, []);

  return [key, rotateKey];
}
