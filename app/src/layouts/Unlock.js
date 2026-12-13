import React, { useState } from "react";
import "./Account.css";
import Form from "../components/form/Form";
import Input from "../components/form/Input";
import { Link } from "react-router-dom";
import { unlockAccount } from "../crypto/account";
import { useKeys } from "../context/KeyContext";

// Shown when the session is still valid but the keys are no longer in memory, e.g.
// after a page reload or in a new tab. Unlocking happens entirely in the browser.
const Unlock = ({ me, logout }) => {
  const { setKeys } = useKeys();
  const [password, setPassword] = useState("");
  const [inputted, setInputted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formMsg, setFormMsg] = useState({ status: null, msg: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setInputted(true);
    if (loading || !password) return;
    setLoading(true);
    try {
      setKeys(await unlockAccount(password, me));
    } catch {
      setFormMsg({ status: "err", msg: "Wrong password" });
      setLoading(false);
    }
  };

  return (
    <main className="form-wrap">
      <Form onSubmit={handleSubmit} data-msg={formMsg.status && formMsg}>
        <h2>Unlock</h2>
        <p>Enter the password for {me.username} to read your messages.</p>
        <Input
          type="password"
          data-label="Password"
          name="password"
          id="unlockPassword"
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="off"
          data-err={inputted && !password && "Required"}
          value={password}
          autoFocus
        />
        <Input type="submit" id="unlockSubmit" loading={[loading]}>
          Unlock
        </Input>
        <span>
          <Link
            to="/login"
            className="link--hover"
            onClick={(e) => {
              e.preventDefault();
              logout();
            }}>
            Log out
          </Link>
        </span>
      </Form>
    </main>
  );
};

export default Unlock;
