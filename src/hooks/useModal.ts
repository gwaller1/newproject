/* src/hooks/useModal.ts */
"use client";

import { useState, useCallback } from "react";

export function useModal<T = undefined>() {
  const [isOpen, setIsOpen]   = useState(false);
  const [data,   setData]     = useState<T | undefined>(undefined);

  const open  = useCallback((payload?: T) => {
    setData(payload);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    // keep data alive briefly so closing animation doesn't flash empty content
    setTimeout(() => setData(undefined), 300);
  }, []);

  return { isOpen, data, open, close };
}