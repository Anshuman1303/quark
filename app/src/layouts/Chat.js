import React, { useEffect, useState } from "react";
import Sidebar from "../components/sidebar/Sidebar";
import { Navigate, Outlet, useNavigate, useParams } from "react-router-dom";
import axios from "../api/axios";
import { UserCircle } from "@phosphor-icons/react";
import useInterval from "../hooks/useInterval";
import NewChat from "../components/sidebar/NewChat";

const Chat = () => {
  const [friends, setFriends] = useState([]);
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
        {friends.map((friend, index) =>
          friend?.toUpperCase().includes(searchFriends?.toUpperCase()) &&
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
        <NewChat />
      </Sidebar>
      <Outlet context={[friends, setFriends, () => setSidebarOpen(true)]} />
    </>
  );
};

export default Chat;
