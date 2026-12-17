import React, { useEffect, useState } from "react";
import "./App.css";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import axios from "../api/axios";
import PopUp from "../components/notification/PopUp";
import { useKeys } from "../context/KeyContext";
import { openAccount } from "../crypto/account";
import { loadUnlockKey } from "../crypto/savedKey";

const App = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { keys, setKeys, clearKeys } = useKeys();
  // undefined while loading, null when logged out, otherwise the /api/me data
  const [me, setMe] = useState(undefined);

  const logout = async () => {
    clearKeys();
    try {
      await axios.post("/logout");
    } catch (err) {
      console.log(err);
    }
    navigate("/login");
  };

  useEffect(() => {
    async function fetchMe() {
      const data = await axios.get("/api/me").then((res) => res.data, () => null);
      setMe(data);
      // Right after login the keys are already in memory; after a reload, reopen them
      // from the saved unlock key. If that fails, log in again.
      if (!data || keys?.username === data.username) return;
      try {
        const unlockKey = await loadUnlockKey(data.sessionKey);
        setKeys(await openAccount(unlockKey, data));
      } catch {
        logout();
      }
    }
    fetchMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (me === null) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  // Nothing below renders until the keys for this user are in memory.
  if (!me || keys?.username !== me.username) {
    return (
      <div className="app">
        <p>loading...</p>
      </div>
    );
  }
  return (
    <div className="app">
      <PopUp />
      <Outlet context={logout} />
    </div>
  );
};

export default App;
