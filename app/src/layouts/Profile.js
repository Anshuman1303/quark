import React from "react";
import "./Profile.css";
import Sidebar from "../components/sidebar/Sidebar";
import { useKeys } from "../context/KeyContext";

const Profile = () => {
  const { keys } = useKeys();
  return (
    <>
      <Sidebar menuSelected={"profile"}>
        <div className="profile">
          <p className="profile__label">Logged in as</p>
          <p className="profile__username">{keys?.username}</p>
        </div>
      </Sidebar>
    </>
  );
};

export default Profile;
