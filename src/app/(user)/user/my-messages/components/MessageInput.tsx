import Button from "@/app/components/Button";
import React from "react";

interface MessageInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onSend: () => void;
  isSending?: any
}

const MessageInput: React.FC<MessageInputProps> = ({ value, onChange, onSend , isSending}) => {
  return (
    <div className="flex items-center p-3 border-t border-gray-800 bg-gray-950 gap-2">
      <textarea
        value={value}
        onChange={onChange}
        placeholder="Type a message..."
        className="flex-1 px-4 py-2 bg-white text-black focus:outline-none  resize-none min-h-[40px] max-h-32"
        rows={1}
        onKeyDown={e => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            onSend();
          }
        }}
      />
      <Button
      text='Send'
      loading={isSending}
      onClick={onSend}
      className="rounded-none"

      />
    </div>
  );
};

export default MessageInput; 