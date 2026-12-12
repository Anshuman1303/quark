import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

// Holds the unlocked keys in memory only. Nothing here is written to storage, so a page
// reload clears it and the user unlocks again with their password.
//
// keys: { username, secretKey, unlockKey, conversations: Map<peer, CryptoKey> } or null
const KeyContext = createContext(null);

export function KeyProvider({ children }) {
  const [keys, setKeysState] = useState(null);

  const setKeys = useCallback(({ username, secretKey, unlockKey }) => {
    setKeysState({ username, secretKey, unlockKey, conversations: new Map() });
  }, []);

  const clearKeys = useCallback(() => setKeysState(null), []);

  const value = useMemo(() => ({ keys, setKeys, clearKeys }), [keys, setKeys, clearKeys]);
  return <KeyContext.Provider value={value}>{children}</KeyContext.Provider>;
}

export function useKeys() {
  return useContext(KeyContext);
}
