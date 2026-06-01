import { useCallback, useEffect, useState } from "react";
import { fetchNextToken } from "../api/client";
import { loadTokenState, saveTokenState, todayISO } from "../lib/storage";

export function useToken(initialToken = 0) {
  const [lastToken, setLastToken] = useState(initialToken);
  const [nextToken, setNextToken] = useState(initialToken + 1);

  const refreshFromServer = useCallback(async () => {
    try {
      const next = await fetchNextToken();
      setNextToken(next);
    } catch {
      const stored = loadTokenState();
      const today = todayISO();
      if (!stored || stored.date !== today) {
        setNextToken(1);
      } else {
        setNextToken(stored.token + 1);
      }
    }
  }, []);

  useEffect(() => {
    refreshFromServer();
    const id = window.setInterval(refreshFromServer, 30000);
    return () => window.clearInterval(id);
  }, [refreshFromServer]);

  const commitToken = useCallback((token: number) => {
    setLastToken(token);
    saveTokenState(token, todayISO());
    setNextToken(token + 1);
  }, []);

  return { lastToken, nextToken, commitToken, refreshFromServer };
}
