"use client";

import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";

export type StorageErrorOperation = "read" | "write";

interface UseLocalStorageOptions<T> {
  parse?: (raw: string) => T;
  onError?: (error: unknown, operation: StorageErrorOperation) => void;
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  options: UseLocalStorageOptions<T> = {},
): {
  value: T;
  setValue: Dispatch<SetStateAction<T>>;
  isHydrated: boolean;
} {
  const [value, setValue] = useState<T>(initialValue);
  const [isHydrated, setIsHydrated] = useState(false);
  const parseRef = useRef(options.parse);
  const onErrorRef = useRef(options.onError);

  useEffect(() => {
    parseRef.current = options.parse;
  }, [options.parse]);

  useEffect(() => {
    onErrorRef.current = options.onError;
  }, [options.onError]);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(key);

      if (stored !== null) {
        const nextValue = parseRef.current
          ? parseRef.current(stored)
          : (JSON.parse(stored) as T);

        setValue(nextValue);
      }
    } catch (error) {
      onErrorRef.current?.(error, "read");
    } finally {
      setIsHydrated(true);
    }
  }, [key]);

  useEffect(() => {
    if (!isHydrated) return;

    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      onErrorRef.current?.(error, "write");
    }
  }, [key, value, isHydrated]);

  return { value, setValue, isHydrated };
}
