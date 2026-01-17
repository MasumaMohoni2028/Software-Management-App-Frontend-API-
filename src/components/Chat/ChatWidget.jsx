import { Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  getProjectMessages,
  sendProjectMessage,
} from "../../api/chatAPI";

function ChatWidget({ user, teammates, projectId, onClose }) {
  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState([]);

  const scrollRef = useRef(null);

  const [groupName] = useState("Team Group Chat");

  /* =========================
     LOAD CHAT FROM BACKEND
     ========================= */
  useEffect(() => {
    if (!projectId) return;

    getProjectMessages(projectId)
      .then((res) => setChatHistory(res.data))
      .catch((err) => console.error("CHAT LOAD ERROR", err));
  }, [projectId]);

  /* =========================
     AUTO SCROLL
     ========================= */
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory]);

  /* =========================
     SEND MESSAGE
     ========================= */
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    try {
      await sendProjectMessage(projectId, message);

      const res = await getProjectMessages(projectId);
      setChatHistory(res.data);

      setMessage("");
    } catch (err) {
      console.error("SEND MESSAGE ERROR", err);
    }
  };

  const formatMessage = (text) => {
    const mentionRegex = /(@\S+)/g;
    return text.split(mentionRegex).map((part, i) =>
      mentionRegex.test(part) ? (
        <span key={i} className="font-bold text-gray-600">
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <div className="bg-white w-85 h-[500px] rounded-xl shadow-2xl flex flex-col">

        {/* HEADER */}
        <div className="bg-red-500 p-3 text-white flex justify-between items-center">
          <span className="font-semibold">{groupName}</span>
          <button onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* CHAT BODY */}
        <div
          ref={scrollRef}
          className="flex-1 p-4 overflow-y-auto bg-gray-50 flex flex-col gap-3"
        >
          {chatHistory.map((chat) => {
            const isMe = chat.sender === user.id;

            return (
              <div
                key={chat.id}
                className={`flex flex-col ${
                  isMe ? "items-end" : "items-start"
                }`}
              >
                <span className="text-[10px] text-gray-500">
                  {isMe ? "You" : chat.sender_username}
                </span>

                <div
                  className={`p-2 rounded-xl text-xs max-w-[80%] ${
                    isMe
                      ? "bg-red-500 text-white"
                      : "bg-white border"
                  }`}
                >
                  {formatMessage(chat.content)}
                </div>
              </div>
            );
          })}
        </div>

        {/* INPUT */}
        <form
          onSubmit={handleSendMessage}
          className="p-3 border-t flex gap-2"
        >
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 border rounded-full px-4 py-2"
          />
          <button
            type="submit"
            className="bg-red-500 text-white p-2 rounded-full"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}

export default ChatWidget;
