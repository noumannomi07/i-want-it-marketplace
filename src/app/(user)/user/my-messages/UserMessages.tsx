'use client'
import React, { useState } from "react";
import { buyers, sellers } from "./components/dummyData";
import ConversationList from "./components/ConversationList";
import ChatWindow from "./components/ChatWindow";
import MessageInput from "./components/MessageInput";

const UserMessages: React.FC = () => {
  const [role, setRole] = useState<"buyer" | "seller">("buyer");
  const conversations = role === "buyer" ? buyers : sellers;
  const [selectedId, setSelectedId] = useState(conversations[0]?.id || "");
  const [input, setInput] = useState("");

  const selectedConversation = conversations.find((c) => c.id === selectedId) || null;

  // Responsive: sidebar toggle for mobile
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-gray-950">
      {/* Role Switcher */}
      <div className="flex justify-center gap-4 py-2 bg-gray-900 border-b border-gray-800">
        <button
          className={`px-4 py-2 rounded-lg font-semibold uppercase transition text-sm ${role === "buyer" ? "bg-bright-green text-black" : "bg-gray-800 text-white"}`}
          onClick={() => setRole("buyer")}
        >
          Buyer
        </button>
        <button
          className={`px-4 py-2 rounded-lg font-semibold uppercase transition text-sm ${role === "seller" ? "bg-bright-green text-black" : "bg-gray-800 text-white"}`}
          onClick={() => setRole("seller")}
        >
          Seller
        </button>
      </div>
      <div className="flex flex-1 h-full w-full overflow-hidden">
        {/* Sidebar (collapsible on mobile) */}
        <div className={`fixed inset-0 z-40 bg-black bg-opacity-60 sm:hidden ${sidebarOpen ? "block" : "hidden"}`} onClick={() => setSidebarOpen(false)} />
        <div className={`absolute z-50 sm:static sm:z-0 h-full ${sidebarOpen ? "block" : "hidden"} sm:block w-64 sm:w-72`}>
          <ConversationList
            conversations={conversations}
            selectedId={selectedId}
            onSelect={(id) => { setSelectedId(id); setSidebarOpen(false); }}
            role={role}
          />
        </div>
        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col h-full">
          {/* Mobile: sidebar toggle button */}
          <div className="sm:hidden flex items-center justify-between p-2 bg-gray-900 border-b border-gray-800">
            <button
              className="text-white text-lg font-bold"
              onClick={() => setSidebarOpen(true)}
            >
              ☰
            </button>
            <span className="text-white font-semibold text-base">Chat</span>
            <div style={{ width: 32 }} />
          </div>
          <div className="flex-1 flex flex-col h-full">
            <ChatWindow conversation={selectedConversation} role={role} />
            {/* Message input (dummy, does not send) */}
            {selectedConversation && (
              <MessageInput
                value={input}
                onChange={e => setInput(e.target.value)}
                onSend={() => setInput("")}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserMessages;