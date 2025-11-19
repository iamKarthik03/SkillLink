import React, { useEffect, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import { useNavigate } from "react-router-dom";

const socket = io("http://localhost:5000");

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(
          "http://localhost:5000/api/lessons/notifications",
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setNotifications(res.data);
        setUnreadCount(res.data.filter((n) => n.status === "pending").length);
      } catch (err) {
        console.error("Failed to fetch notifications:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();

    const userId = localStorage.getItem("userId");
    if (userId) socket.emit("join", userId);

    socket.on("new-lesson-request", (req) => {
      setNotifications((prev) => [req, ...prev]);
      setUnreadCount((count) => count + 1);
    });

    socket.on("lesson-accepted", (data) => {
      setNotifications((prev) => [
        {
          _id: data.lessonId,
          tutorName: data.tutorName,
          learnerName: data.learnerName,
          topic: data.topic,
          message: data.message,
          status: "accepted",
          chatId: data.chatId,
        },
        ...prev,
      ]);
    });

    socket.on("lesson-rejected", (data) => {
      setNotifications((prev) => [
        {
          _id: data.lessonId,
          tutorName: data.tutorName,
          learnerName: data.learnerName,
          topic: data.topic,
          message: data.message,
          status: "rejected",
        },
        ...prev,
      ]);
    });

    return () => {
      socket.off("new-lesson-request");
      socket.off("lesson-accepted");
      socket.off("lesson-rejected");
    };
  }, []);

  const updateRequestStatus = async (id, status) => {
    try {
      const token = localStorage.getItem("token");
      const endpoint =
        status === "accepted"
          ? `http://localhost:5000/api/lessons/accept/${id}`
          : `http://localhost:5000/api/lessons/reject/${id}`;

      const res = await axios.put(endpoint, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const updatedLesson = res.data.lesson;
      const chatId = res.data.chatId;

      setNotifications((prev) =>
        prev.map((n) =>
          n._id === id ? { ...n, status, chatId: chatId || n.chatId } : n
        )
      );
      setUnreadCount((count) => Math.max(0, count - 1));

      if (status === "accepted" && chatId) {
        navigate(`/chat/${chatId}`);
      }
    } catch (err) {
      console.error("Failed to update request:", err);
      alert(err.response?.data?.message || "Failed to update request");
    }
  };

  if (loading) return <p className="p-6">Loading notifications...</p>;

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-4">
        <h2 className="text-2xl font-bold text-indigo-700 dark:text-white">
          Notifications
        </h2>
        <div className="relative">
          <span className="text-3xl">🔔</span>
          {unreadCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
      </div>

      {notifications.length === 0 ? (
        <p>No new notifications yet.</p>
      ) : (
        <div className="space-y-4">
          {notifications.map((n) => (
            <div
              key={n._id}
              className="bg-white dark:bg-[#1e293b] p-4 rounded shadow flex justify-between items-center"
            >
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>{n.learnerName || n.tutorName}</strong>{" "}
                  {n.status === "pending"
                    ? "requested a lesson"
                    : `lesson ${n.status}`}{" "}
                  on <strong>{n.topic || "a topic"}</strong>
                </p>
                {n.message && (
                  <p className="text-sm text-gray-700 dark:text-gray-400 mt-1">
                    Message: {n.message}
                  </p>
                )}
                <p className="text-xs text-gray-500 mt-1">Status: {n.status}</p>
              </div>

              {n.status === "pending" ? (
                <div className="flex gap-2">
                  <button
                    onClick={() => updateRequestStatus(n._id, "accepted")}
                    className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => updateRequestStatus(n._id, "rejected")}
                    className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    Reject
                  </button>
                </div>
              ) : n.status === "accepted" && n.chatId ? (
                <button
                  onClick={() => navigate(`/chat/${n.chatId}`)}
                  className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Chat
                </button>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;
