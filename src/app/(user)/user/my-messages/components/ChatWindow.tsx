import React, { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";

interface ChatWindowProps {
  conversation: any | null;
  role: "buyer" | "seller";
}

const DateSeparator = ({ date }: { date: Date }) => (
  <div className="flex justify-center my-2">
    <span className="bg-bright-green text-black text-xs px-3 py-1 rounded-full shadow font-bold">
      {date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
    </span>
  </div>
);

const OfferMessageCard = ({ msg, from }: { msg: any, from: string }) => (
  <div className={`flex ${from === 'me' ? 'justify-end' : 'justify-start'} w-full`}>
    <div className={`rounded-lg p-3 mb-4 max-w-[25rem] ${from === 'me' ? 'bg-gray-100 text-black' : 'bg-gray-100 text-black'}`}>
      <div className="flex flex-wrap justify-between items-start gap-2 mb-1">
        <span className="font-bold">{msg.senderUser?.fullname || msg.senderUser?.username || 'Seller'}</span>
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center w-full gap-6">
            {msg.offerPrice && (
              <span className="ml-2 font-semibold text-xs">Offer Price:</span>
            )}
            {msg.offerPrice && (
              <span className="bg-bright-green text-black px-2 py-1 rounded-full text-xs font-bold">${parseFloat(msg.offerPrice).toFixed(2)}</span>
            )}
          </div>
          <div className="flex justify-between items-center w-full gap-6">
            {msg.shippingPrice && (
              <span className="ml-2 font-semibold text-xs">Shipping Charges:</span>
            )}
            {msg.shippingPrice && (
              <span className="bg-bright-green text-black px-2 py-1 rounded-full text-xs font-bold">${parseFloat(msg.shippingPrice).toFixed(2)}</span>
            )}
          </div>
        </div>
      </div>
      <div className="mb-2">{msg.message}</div>
      {msg.images && msg.images.length > 0 && (
        <div className="flex gap-2 mt-2 flex-wrap">
          {msg.images.slice(0, 5).map((img: any) => (
            <img
              key={img.id}
              src={img.imageURL}
              alt="attachment"
              className="w-16 h-16 object-cover rounded-md border border-gray-300"
            />
          ))}
        </div>
      )}
      {/* Time for offer card */}
      <div className="text-xs text-gray-500 mt-2 text-right">
        {msg.createdAt && new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}
      </div>
    </div>
  </div>
);

const ChatWindow: React.FC<ChatWindowProps> = ({ conversation, role }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation]);

  if (!conversation) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-950 text-gray-400 text-lg">
        Select a conversation to start communication.
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-950 h-full min-h-0">
      {/* Sticky header */}
      <div className="p-4 border-b border-gray-800 flex items-center gap-3 sticky top-0 z-10 bg-gray-950">
        <img src={conversation.avatar} alt={conversation.name} className="w-10 h-10 rounded-md object-cover border border-gray-700" />
        <div>
          <div className="text-white font-semibold text-lg">{conversation.name}</div>
          {conversation.description && (
            <div className="text-gray-400 text-xs mt-1 max-w-lg">{conversation.description}</div>
          )}
        </div>
      </div>
      {/* Scrollable messages area with extra bottom padding for input */}
      <div className="flex-1 overflow-y-auto p-4 space-y-1 min-h-0 pb-0 sm:pb-0">
        {(() => {
          let lastDate: string | null = null;
          return conversation.messages.map((msg: any, idx: number) => {
            const msgDate = msg.__raw?.createdAt || msg.createdAt;
            const dateObj = new Date(msgDate);
            const dateStr = dateObj.toDateString();
            const showDate = lastDate !== dateStr;
            lastDate = dateStr;

            return (
              <React.Fragment key={(msg.__raw?.id || msg.time + '-' + idx) + '-frag'}>
                {showDate && <DateSeparator date={dateObj} />}
                {idx === 0 ? (
                  <OfferMessageCard key={msg.time + '-offer'} msg={msg.__raw || {}} from={msg.from} />
                ) : (
                  <MessageBubble
                    key={idx}
                    from={msg.from}
                    text={msg.text}
                    time={msg.time}
                    senderName={msg.senderName || msg.__raw?.senderUser?.fullname || msg.__raw?.senderUser?.username || 'User'}
                  />
                )}
              </React.Fragment>
            );
          });
        })()}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
};

export default ChatWindow; 