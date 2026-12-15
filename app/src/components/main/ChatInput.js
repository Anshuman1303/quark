import React, { useState } from "react";
import { PaperPlaneRight } from "@phosphor-icons/react";
import "./ChatInput.css";
import { trim } from "validator";

export const MAX_MESSAGE_LENGTH = 4000;

// onSend(text) encrypts and sends the message; if it fails, the text is put back.
const ChatInput = ({ onSend }) => {
  const [label, setLabel] = useState(true);
  const [msg, setMsg] = useState("");
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!trim(msg)) return;
    const text = msg;
    setMsg("");
    try {
      await onSend(text);
    } catch (err) {
      console.log(err);
      setMsg((current) => current || text);
    }
  };
  return (
    <form className="chat-input-form" onSubmit={handleSubmit}>
      <textarea
        rows="1"
        className="chat-input-input"
        type="text"
        name="msg"
        id="msg"
        autoComplete="off"
        maxLength={MAX_MESSAGE_LENGTH}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            e.target.form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
          }
        }}
        onBlur={() => setLabel(true)}
        onFocus={() => setLabel(false)}
        onChange={(e) => setMsg(e.target.value)}
        value={msg}
        autoFocus
      />
      {label && !msg && (
        <label htmlFor="msg" className="chat-input-label">
          Type a message
        </label>
      )}
      <button type="submit" className="chat-input-but">
        <PaperPlaneRight className="icon" weight="duotone" />
      </button>
    </form>
  );
};

export default ChatInput;
