import { useEffect, useState } from "react";

/**
 * Estado React persistido en localStorage.
 * Si el almacenamiento no esta disponible o el valor guardado no es valido,
 * se usa el valor inicial y la app sigue funcionando sin bloquearse.
 */
export function usePersistentState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored === null ? initialValue : (JSON.parse(stored) as T);
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Almacenamiento no disponible (modo privado, cuota llena, etc.).
    }
  }, [key, value]);

  return [value, setValue] as const;
}
