import React from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import "./SearchInput.css";

const SearchBar = () => {
  return (
    <div className="search-wrap">
      <label htmlFor="searchChats">
        <MagnifyingGlass />
      </label>
      <input type="text" name="search" id="searchChats" className="search" placeholder="Search" autoComplete="off" />
    </div>
  );
};

export default SearchBar;
