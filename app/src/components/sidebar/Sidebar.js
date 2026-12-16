import "./Sidebar.css";
import React from "react";
import Sidemenu from "./Sidemenu";
import SidebarHeader from "./SidebarHeader";
import SearchBar from "./SearchInput";

// drawer: on small screens the sidebar is hidden off-screen (a chat is open) and slides in when open.
const Sidebar = ({ children, menuSelected, setSearchFriends, drawer = false, open = false, onClose }) => {
  return (
    <>
      {drawer && open && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar${drawer ? " sidebar--drawer" : ""}${drawer && open ? " sidebar--open" : ""}`}>
        <Sidemenu menuSelected={menuSelected} />
        <SidebarHeader menuSelected={menuSelected}>
          {menuSelected === "chat" && <SearchBar setSearchFriends={setSearchFriends} />}
        </SidebarHeader>
        <main className="sidebar__main">{children}</main>
      </aside>
    </>
  );
};

export default Sidebar;
