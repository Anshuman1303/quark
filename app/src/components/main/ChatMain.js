import React, { useCallback, useEffect, useRef, useState } from "react";
import "./ChatMain.css";
import ChatInput from "./ChatInput";
import axios from "../../api/axios";
import { loadConversation, ensureConversation } from "../../api/conversations";
import { encryptMessage, decryptMessage } from "../../crypto/conversation";
import { useKeys } from "../../context/KeyContext";
import { useOutletContext, useParams } from "react-router-dom";
import { format } from "date-fns";
import { List } from "@phosphor-icons/react";
import useInterval from "../../hooks/useInterval";

// Newest first, because the list is laid out with column-reverse. Merging by id means a
// message that arrives twice (e.g. our own message coming back from a poll) shows once.
const merge = (current, incoming) => {
  const byId = new Map(current.map((m) => [m.id, m]));
  incoming.forEach((m) => byId.set(m.id, m));
  return [...byId.values()].sort((a, b) => b.id - a.id);
};

const localDay = (time) => format(new Date(time), "yyyy-MM-dd");

const ChatMain = () => {
  const [friends, setFriends, openSidebar] = useOutletContext();
  const { keys } = useKeys();
  const username = useParams()?.username;
  const [msgs, setMsgs] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | notfound | error
  const conversation = useRef(null); // { peer, key }; key is null until someone writes
  const lastId = useRef(0); // highest message id received from the server
  const polling = useRef(false);

  // Fetches and decrypts messages newer than lastId for the open conversation.
  const fetchNew = useCallback(async () => {
    const conv = conversation.current;
    if (!conv?.key) return;
    const { data } = await axios.post("/api/getmsgs", { username: conv.peer, afterId: lastId.current });
    if (conversation.current !== conv || !data.msgs.length) return;
    lastId.current = Math.max(lastId.current, data.msgs[data.msgs.length - 1].id);
    const decrypted = await Promise.all(
      data.msgs.map(async (row) => {
        const [sender, receiver] = row.sent ? [keys.username, conv.peer] : [conv.peer, keys.username];
        let text = null;
        try {
          text = await decryptMessage(conv.key, row.iv, row.ct, sender, receiver);
        } catch {
          // Shown as undecryptable instead of breaking the chat.
        }
        return { id: row.id, msg: text, time: row.time, sent: row.sent };
      })
    );
    if (conversation.current === conv) setMsgs((current) => merge(current, decrypted));
  }, [keys]);

  // Opening a chat: unlock (or accept) the conversation, then load its messages.
  useEffect(() => {
    let cancelled = false;
    conversation.current = null;
    lastId.current = 0;
    setMsgs([]);
    setStatus("loading");
    (async () => {
      try {
        const conv = await loadConversation(keys, username);
        if (cancelled) return;
        conversation.current = conv;
        setStatus("ready");
        await fetchNew();
      } catch (err) {
        if (cancelled) return;
        console.log(err);
        setStatus(err.response?.status === 404 ? "notfound" : "error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [username, keys, fetchNew]);

  useInterval(async () => {
    if (polling.current || !conversation.current) return;
    polling.current = true;
    try {
      // Nobody has written yet: check whether the other person has started the conversation.
      if (!conversation.current.key) {
        const conv = await loadConversation(keys, username);
        if (conv.key && conversation.current?.peer === conv.peer) conversation.current = conv;
      }
      await fetchNew();
    } catch (err) {
      console.log(err);
    } finally {
      polling.current = false;
    }
  }, 1500);

  const send = async (text) => {
    const conv = await ensureConversation(keys, username);
    if (conversation.current?.peer === conv.peer) conversation.current = conv;
    const { iv, ct } = await encryptMessage(conv.key, text, keys.username, conv.peer);
    const { data } = await axios.post("/api/msg", { username: conv.peer, iv, ct });
    if (conversation.current === conv) {
      setMsgs((current) => merge(current, [{ id: data.id, msg: text, time: data.time, sent: true }]));
    }
    setFriends([conv.peer, ...friends.filter((friend) => friend.toLowerCase() !== conv.peer.toLowerCase())]);
  };

  // Shown on small screens only (see ChatMain.css): opens the chat list and names the open chat.
  const header = (
    <header className="chat-main__header">
      <button type="button" className="chat-main__menu" onClick={openSidebar} aria-label="Show chats">
        <List />
      </button>
      <h3>{username}</h3>
    </header>
  );

  if (status === "notfound" || status === "error") {
    return (
      <main className="chat-main">
        {header}
        <p className="chat-status">{status === "notfound" ? `No user called ${username}` : "Could not load this chat"}</p>
      </main>
    );
  }

  return (
    <main className="chat-main">
      {header}
      <div className="chats">
        {msgs.map((msg, index) => (
          <React.Fragment key={msg.id}>
            <div className={`msg ${msg.sent ? "sent" : "received"}${msg.msg === null ? " undecryptable" : ""}`}>
              {msg.msg === null ? "Could not decrypt this message" : msg.msg}
              <p className="time">{format(new Date(msg.time), "hh:mm aa")}</p>
            </div>
            {(index === msgs.length - 1 || localDay(msgs[index + 1].time) !== localDay(msg.time)) && (
              <p className="date">{format(new Date(msg.time), "PPP")}</p>
            )}
          </React.Fragment>
        ))}
      </div>
      <ChatInput onSend={send} />
    </main>
  );
};

export default ChatMain;
