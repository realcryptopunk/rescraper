export interface ServerState {
  isRunning: boolean;
  abortController: AbortController | null;
  startedAt: string | null;
  error: string | null;
}

export const serverState: ServerState = {
  isRunning: false,
  abortController: null,
  startedAt: null,
  error: null,
};
