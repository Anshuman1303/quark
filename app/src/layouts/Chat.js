import React, { useEffect, useState } from "react";
import Sidebar from "../components/sidebar/Sidebar";
import { Outlet, useNavigate, useParams } from "react-router-dom";
import axios from "../api/axios";
import { UserCircle } from "@phosphor-icons/react";
import useInterval from "../hooks/useInterval";

const Chat = () => {
  const [friends, setFriends] = useState([]);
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
      <Sidebar menuSelected={"chat"}>
        {friends.map((friend, index) => (
          <li key={index} className={`${username === friend && "active"}`} onClick={() => navigate(`/chat/${friend}`)}>
            <UserCircle className="icon" weight="thin" />
            <p>{friend}</p>
          </li>
        ))}
      </Sidebar>
      <Outlet context={[friends, setFriends]} />
    </>
  );
};

export default Chat;
