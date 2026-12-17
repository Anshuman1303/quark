import React, { useEffect, useState } from "react";
import Sidebar from "../components/sidebar/Sidebar";
import { Navigate, Outlet, useNavigate, useParams } from "react-router-dom";
import axios from "../api/axios";
import { UserCircle } from "@phosphor-icons/react";
import useInterval from "../hooks/useInterval";
import NewChat from "../components/sidebar/NewChat";

const Chat = () => {
  const [friends, setFriends] = useState([]);
  const [loaded, setLoaded] = useState(false); // friends fetched at least once
  const [searchFriends, setSearchFriends] = useState("");
  // On small screens the sidebar slides over an open chat; it closes whenever a chat is opened.
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const username = useParams()?.username;
  useEffect(() => {
    async function getFriends() {
      try {
        const response = await axios.get("/api/getfrnds");
        setFriends(response?.data?.friends);
        setLoaded(true);
      } catch (err) {
        console.log(err);
      }
    }
    getFriends();
  }, []);
  useEffect(() => setSidebarOpen(false), [username]);
  useInterval(async () => {
    try {
      const response = await axios.get("/api/getfrnds");
      setFriends(response?.data?.friends);
      setLoaded(true);
    } catch (err) {
      console.log(err);
    }
  }, 2000);
  return (
    <>
      <Sidebar
        setSearchFriends={setSearchFriends}
        menuSelected={"chat"}
        drawer={Boolean(username)}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}>
        {friends.filter((friend) => friend?.toUpperCase().includes(searchFriends?.toUpperCase())).map((friend, index) =>
          username?.toUpperCase() === friend?.toUpperCase() &&
          username !== friend ? (
            <Navigate to={`/chat/${friend}`} />
          ) : (
            <li
              key={index}
              className={`friend${username?.toUpperCase() === friend?.toUpperCase() && " active"}`}
              onClick={() => {
                setSidebarOpen(false);
                navigate(`/chat/${friend}`);
              }}>
              <UserCircle className="icon" weight="thin" />
              <p>{friend}</p>
            </li>
          )
        )}
        {loaded && !friends.length && (
          <div className="sidebar__empty">
            <p>No chats yet. Press + to message someone by their username.</p>
            <p className="sidebar__demo">
              <strong>Just trying Quark?</strong> Open a private window, register a second account and message it.
            </p>
          </div>
        )}
        <NewChat label={loaded && !friends.length} />
      </Sidebar>
      {username ? (
        <Outlet context={[friends, setFriends, () => setSidebarOpen(true)]} />
      ) : (
        <div className="chat-placeholder">
          <p>Select a chat, or press + to message someone by their username.</p>
          <p>Messages are end-to-end encrypted: only you and the other person can read them.</p>
        </div>
      )}
    </>
  );
};

export default Chat;
