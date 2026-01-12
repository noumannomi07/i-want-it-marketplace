import React from "react";
import { FiX } from "react-icons/fi";

interface ConversationListProps {
  conversations: any[];
  selectedId: string;
  onSelect: (id: string) => void;
  role: "buyer" | "seller";
  onClose?: () => void;
}

const ConversationList: React.FC<ConversationListProps> = ({ conversations, selectedId, onSelect, role, onClose }) => {
  return (
    <aside className="w-full sm:w-72 bg-gray-900 border-r border-gray-800 flex-shrink-0 overflow-y-auto h-full">
             {onClose && (
      <div className="flex items-center justify-between p-4 text-lg font-bold text-white border-b border-gray-700 uppercase">
        <span>{role === "buyer" ? "MY Listings" : "Your Offers"}</span>
        {onClose && (
          <button onClick={onClose} className="text-white text-2xl focus:outline-none">
            <FiX />
          </button>
        )}
      </div>
        )}
      <ul className="divide-y divide-gray-800">
        {conversations.map((conv) => (
          <li
            key={conv.id}
            className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-800 transition ${selectedId == conv.id ? "bg-gray-800" : ""}`}
            onClick={() => onSelect(conv.id)}
          >
            <img
              src={conv.avatar}
              alt={conv.name}
              className="w-10 h-10 rounded-md object-cover border border-gray-700"
            />
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-white truncate">{conv.name}</div>
              {/* <div className="text-xs text-gray-400 truncate">
                {conv.messages[conv.messages.length - 1]?.text || "No messages yet."}
              </div> */}
            </div>
          </li>
        ))}
      </ul>
    </aside>
  );
};

export default ConversationList; 