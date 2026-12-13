import React, { useEffect, useState } from "react";
import "./App.css";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import axios from "../api/axios";
import PopUp from "../components/notification/PopUp";
import Unlock from "./Unlock";
import { useKeys } from "../context/KeyContext";

const App = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { keys, clearKeys } = useKeys();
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
      try {
        const res = await axios.get("/api/me");
        setMe(res.data);
      } catch (err) {
        setMe(null);
      }
    }
    fetchMe();
  }, []);

  if (me === undefined) {
    return (
      <div className="app">
        <p>loading...</p>
      </div>
    );
  }
  if (me === null) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  // Logged in, but the keys are not in memory (page reload, new tab): ask for the password.
  if (!keys || keys.username !== me.username) {
    return <Unlock me={me} logout={logout} />;
  }
  return (
    <div className="app">
      <PopUp />
      <Outlet context={logout} />
    </div>
  );
};

export default App;
