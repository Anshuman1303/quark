import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { forgetUnlockKey } from "../crypto/savedKey";

// Holds the unlocked keys in memory. The only thing kept across a page reload is the
// unlock key, locked with the session (see savedKey.js); App reopens the rest from it.
//
// keys: { username, secretKey, unlockKey, conversations: Map<peer, CryptoKey> } or null
const KeyContext = createContext(null);

export function KeyProvider({ children }) {
  const [keys, setKeysState] = useState(null);

  const setKeys = useCallback(({ username, secretKey, unlockKey }) => {
    setKeysState({ username, secretKey, unlockKey, conversations: new Map() });
  }, []);

  const clearKeys = useCallback(() => {
    forgetUnlockKey();
    setKeysState(null);
  }, []);

  const value = useMemo(() => ({ keys, setKeys, clearKeys }), [keys, setKeys, clearKeys]);
  return <KeyContext.Provider value={value}>{children}</KeyContext.Provider>;
}

export function useKeys() {
  return useContext(KeyContext);
}
