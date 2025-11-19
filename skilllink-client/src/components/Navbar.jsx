import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, Menu, Search } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import io from "socket.io-client";

const socket = io("http://localhost:5000");

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [notificationsCount, setNotificationsCount] = useState(0);

  const menuRef = useRef();
  const navigate = useNavigate();

  const toggleMenu = () => setMenuOpen(!menuOpen);

  useEffect(() => {
    // Close menu when clicked outside
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle socket notifications
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user?._id) return;

    socket.emit("join", user._id);

    // Learner gets notified when tutor accepts/rejects
    socket.on("lessonAccepted", () => {
      setNotificationsCount((prev) => prev + 1);
      alert("✅ Your lesson request was accepted! Chat is now enabled.");
    });

    socket.on("lessonRejected", () => {
      setNotificationsCount((prev) => prev + 1);
      alert("❌ Your lesson request was rejected.");
    });

    // Tutor gets new requests
    socket.on("newLessonRequest", () => {
      setNotificationsCount((prev) => prev + 1);
    });

    return () => {
      socket.off("lessonAccepted");
      socket.off("lessonRejected");
      socket.off("newLessonRequest");
    };
  }, []);

  const handleSearch = (e) => {
    if (e.key === "Enter" && query.trim()) {
      navigate(`/search?q=${query.trim()}`);
    }
  };

  return (
    <nav className="relative flex justify-between items-center px-6 py-3 bg-white dark:bg-gray-800 shadow-md">
      <Link
        to="/dashboard"
        className="text-2xl font-bold text-indigo-700 dark:text-white"
      >
        SkillLink
      </Link>

      <div className="flex items-center gap-4 relative">
        {/* Search bar */}
        <div className="relative">
          <Search
            className="absolute left-2 top-2.5 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search topics"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleSearch}
            className="pl-8 pr-3 py-1 border rounded-md bg-white text-black"
          />
        </div>

        {/* Notifications */}
        <div className="relative">
          <Bell
            onClick={() => {
              setNotificationsCount(0); // reset badge when opened
              navigate("/notifications");
            }}
            className="text-gray-600 dark:text-gray-300 cursor-pointer"
          />
          {notificationsCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {notificationsCount}
            </span>
          )}
        </div>

        <ThemeToggle />

        {/* Hamburger menu */}
        <Menu
          onClick={toggleMenu}
          className="text-gray-600 dark:text-gray-300 cursor-pointer"
        />

        {menuOpen && (
          <div
            ref={menuRef}
            className="absolute right-0 top-14 w-52 bg-white dark:bg-gray-700 border rounded-lg shadow-md animate-fade-in z-50"
          >
            <Link
              to="/dashboard"
              className="block px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-800 dark:text-white"
            >
              🏠 Dashboard
            </Link>
            <Link
              to="/profile"
              className="block px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-800 dark:text-white"
            >
              👤 Profile
            </Link>
            <Link
              to="/chat"
              className="block px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-800 dark:text-white"
            >
              💬 Chat
            </Link>
            <Link
              to="/settings"
              className="block px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-800 dark:text-white"
            >
              ⚙️ Settings
            </Link>
            <Link
              to="/credits"
              className="block px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-800 dark:text-white"
            >
              🪙 Credit History
            </Link>
            <Link
              to="/login"
              className="block px-4 py-2 text-sm hover:bg-red-100 dark:hover:bg-red-600 text-red-600 dark:text-red-400"
            >
              🚪 Logout
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
