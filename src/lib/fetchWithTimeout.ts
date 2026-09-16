import { toast } from 'sonner';

export interface FetchWithTimeoutOptions extends RequestInit {
  timeoutMs?: number;
  slowWarningMs?: number;
  slowWarningMessage?: string;
  retries?: number;
  retryDelayMs?: number;
}

/**
 * Enhanced fetch wrapper with:
 * 1. Abort timeout so requests don't hang indefinitely on poor office wifi.
 * 2. Progressive feedback if the request takes longer than slowWarningMs ("Taking longer than expected...").
 * 3. Configurable exponential/linear retry for idempotent or retryable operations.
 */
export async function fetchWithTimeout(
  url: string,
  options: FetchWithTimeoutOptions = {}
): Promise<Response> {
  const {
    timeoutMs = 15000,
    slowWarningMs = 3500,
    slowWarningMessage = 'Taking longer than expected on office wifi, still trying...',
    retries = 0,
    retryDelayMs = 1000,
    ...fetchOptions
  } = options;

  let attempt = 0;

  while (attempt <= retries) {
    const controller = new AbortController();
    let slowToastId: string | number | null = null;

    const timeoutTimer = setTimeout(() => {
      controller.abort(new Error(`Request timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    const slowTimer = setTimeout(() => {
      slowToastId = toast.loading(slowWarningMessage, {
        duration: 8000,
      });
    }, slowWarningMs);

    // If caller provided their own abort signal, link it
    if (fetchOptions.signal) {
      fetchOptions.signal.addEventListener('abort', () => {
        controller.abort();
      });
    }

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        signal: controller.signal,
      });

      clearTimeout(timeoutTimer);
      clearTimeout(slowTimer);
      if (slowToastId) {
        toast.dismiss(slowToastId);
      }

      return response;
    } catch (err: unknown) {
      clearTimeout(timeoutTimer);
      clearTimeout(slowTimer);
      if (slowToastId) {
        toast.dismiss(slowToastId);
      }

      const isAbort = (err as Error)?.name === 'AbortError' || controller.signal.aborted;
      const isLastAttempt = attempt >= retries;

      if (isLastAttempt) {
        if (isAbort) {
          throw new Error('Connection timed out. Please check your internet connection and try again.');
        }
        throw err;
      }

      // Wait before retrying
      attempt++;
      await new Promise((resolve) => setTimeout(resolve, retryDelayMs * attempt));
    }
  }

  throw new Error('Network request failed after maximum retries.');
}
