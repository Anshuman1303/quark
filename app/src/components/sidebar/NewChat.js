import React, { useState } from "react";
import { Plus, PaperPlaneRight } from "@phosphor-icons/react";
import "./NewChat.css";
import { useNavigate } from "react-router-dom";
// label: show "New chat" next to the plus, for people who have no chats yet.
const NewChat = ({ label = false }) => {
  const [showInput, setShowInput] = useState(false);
  const [username, setUsername] = useState("");
  const navigate = useNavigate();
  const handleSubmit = async (e) => {
    e.preventDefault();
    setShowInput(false);
    setUsername("");
    if (username) navigate(`/chat/${username}`);
  };
  return (
    <form className="new-chat-form" onSubmit={handleSubmit}>
      {showInput && (
        <input className="new-chat-input" placeholder="Username to message" autoFocus onChange={(e) => setUsername(e.target.value)} />
      )}
      <button
        type={showInput ? "button" : "submit"}
        className={`new-chat-button${showInput ? " submit" : ""}${label && !showInput ? " new-chat-button--labelled" : ""}`}
        title={showInput ? "Start chat" : "New chat"}
        aria-label={showInput ? "Start chat" : "New chat"}
        onClick={() => setShowInput(!showInput)}>
        {showInput ? <PaperPlaneRight /> : <Plus />}
        {label && !showInput && <span>New chat</span>}
      </button>
    </form>
  );
};

export default NewChat;
