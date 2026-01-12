import React from "react";

interface MessageBubbleProps {
  from: string;
  text: string;
  time: string;
  senderName?: string;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ from, text, time, senderName }) => {
  const isMe = from === "me";
  // Format time as '7:04 PM'
  const formattedTime = new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  return (
    <div className={`flex ${isMe ? "justify-end" : "justify-start"} mb-2 w-full`}>
      <div
        className={` px-4 py-2 rounded-lg shadow text-sm break-words max-w-[20rem]
          ${isMe ? "bg-gray-100 text-black rounded-br-none " : "bg-gray-800 text-white rounded-bl-none"}
        `}
      >
        {/* Sender name */}
    <div className="flex justify-between gap-4">
          <div className="font-bold text-xs">{senderName || (isMe ? 'Me' : 'User')}</div>
            <div className={`text-xs text-right
          ${isMe ? " text-black" : "text-white"}
        `}>{formattedTime}</div>
    </div>
        <div>{text}</div>
    
      </div>
    </div>
  );
};

export default MessageBubble; 