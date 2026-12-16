import { useEffect, useState } from "react";
import { type ApiError, toApiError } from "./api";

export type Loaded<T> = { data?: T; stale: boolean; error?: ApiError; reload(): void };

type Answer<T> = { inputKey?: string; data?: T; error?: ApiError };

export function useLoad<T>(load: (() => Promise<T>) | null, input: unknown[]): Loaded<T> {
  const inputKey = JSON.stringify(input);
  const [answer, setAnswer] = useState<Answer<T>>({});
  const [reloads, setReloads] = useState(0);

  useEffect(() => {
    setAnswer(({ data }) => ({ data }));
  }, [inputKey]);

  useEffect(() => {
    if (!load) return;
    let isLatestRequest = true;
    load().then(
      (data) => {
        if (isLatestRequest) setAnswer({ inputKey, data });
      },
      (error: unknown) => {
        if (isLatestRequest) setAnswer(({ data }) => ({ inputKey, data, error: toApiError(error) }));
      },
    );
    return () => {
      isLatestRequest = false;
    };
  }, [inputKey, reloads]);

  return {
    data: answer.data,
    stale: answer.inputKey !== inputKey,
    error: answer.inputKey === inputKey ? answer.error : undefined,
    reload: () => setReloads((count) => count + 1),
  };
}
