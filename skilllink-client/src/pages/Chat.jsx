import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

function Chat() {
  const { chatId } = useParams();
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  const userId = localStorage.getItem("userId");
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchChats = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/chat", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setChats(res.data);

        if (chatId) {
          const found = res.data.find((c) => c._id === chatId);
          if (found) openChat(found);
        }
      } catch (err) {
        console.error("Failed to fetch chats", err);
      }
    };

    fetchChats();
    socket.emit("join", userId);

    socket.on("new-message", ({ chatId: incomingChatId, message }) => {
      if (activeChat && activeChat._id === incomingChatId) {
        setMessages((prev) => [...prev, message]);
      }
    });

    return () => socket.off("new-message");
  }, [chatId, activeChat?._id]);

  const loadMessages = async (chatId) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/chat/${chatId}/messages`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessages(res.data);
    } catch (err) {
      console.error("Failed to load messages", err);
    }
  };

  const openChat = (chat) => {
    setActiveChat(chat);
    socket.emit("join", chat._id); // Join room
    loadMessages(chat._id);
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    const msgData = { chatId: activeChat._id, sender: userId, content: newMessage };
    
    // Emit to socket
    socket.emit("send-message", msgData);

    // Optimistic update (sender sees message immediately)
    setMessages((prev) => [...prev, { ...msgData, _id: Date.now() }]);
    setNewMessage("");

    // Save to backend
    try {
      await axios.post(
        `http://localhost:5000/api/chat/${activeChat._id}/messages`,
        { content: msgData.content },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (err) {
      console.error("Send message failed", err);
    }
  };

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div className="w-1/3 border-r p-4 bg-gray-100 dark:bg-gray-800">
        <h2 className="text-lg font-bold mb-4">Chats</h2>
        {chats.map((c) => (
          <div
            key={c._id}
            onClick={() => openChat(c)}
            className={`p-2 cursor-pointer rounded ${
              activeChat?._id === c._id
                ? "bg-indigo-600 text-white"
                : "hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            {c.participants.map(
              (p) => p._id !== userId && <span key={p._id}>{p.name}</span>
            )}
          </div>
        ))}
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col">
        {activeChat ? (
          <>
            <div className="p-4 border-b">
              <h3 className="font-bold">
                Chat with{" "}
                {activeChat.participants.map(
                  (p) => p._id !== userId && <span key={p._id}>{p.name}</span>
                )}
              </h3>
            </div>
            <div className="flex-1 p-4 overflow-y-auto">
              {messages.map((m) => {
                const senderIdStr =
                  typeof m.sender === "object"
                    ? m.sender._id || m.sender.toString()
                    : m.sender;
                const isMe = senderIdStr === userId;

                return (
                  <div
                    key={m._id}
                    className={`mb-2 ${isMe ? "text-right" : "text-left"}`}
                  >
                    <span
                      className={`inline-block px-3 py-1 rounded ${
                        isMe
                          ? "bg-indigo-600 text-white"
                          : "bg-gray-300 dark:bg-gray-700 text-black dark:text-white"
                      }`}
                    >
                      {m.content}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="p-4 border-t flex">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
                }}
                className="flex-1 border rounded px-3 py-2"
                placeholder="Type a message..."
              />
              <button
                onClick={sendMessage}
                className="ml-2 bg-indigo-600 text-white px-4 py-2 rounded"
              >
                Send
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center flex-1">
            Select a chat to start messaging
          </div>
        )}
      </div>
    </div>
  );
}

export default Chat;
