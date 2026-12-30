import { useEffect, useState } from "react";
import { apiGet } from "../api/client";

interface State<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
}

/** Завантажує дані з API і повторює запит, коли змінюється адреса. */
export function useApi<T>(path: string): State<T> {
  const [state, setState] = useState<State<T>>({ data: null, error: null, loading: true });

  useEffect(() => {
    const controller = new AbortController();
    setState((prev) => ({ ...prev, error: null, loading: true }));
    apiGet<T>(path, controller.signal)
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((error: Error) => {
        // Запит скасовано, бо адреса вже змінилася
        if (controller.signal.aborted) return;
        setState({ data: null, error: error.message, loading: false });
      });
    return () => controller.abort();
  }, [path]);

  return state;
}
