import React from "react";
import { BsStars } from "react-icons/bs";

interface TextAreaProps {
  label?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  name?: string;
  placeholder?: string;
  className?: string;
  note?: string;
  noteText?: string;
  isShowAIButton?: boolean;
  isRewrite?: boolean;
  onRewrite?: () => void;
  isRewriting?: boolean;
}

const TextArea: React.FC<TextAreaProps> = ({
  label,
  value,
  onChange,
  name,
  placeholder,
  className,
  note,
  noteText,
  isShowAIButton,
  isRewrite,
  onRewrite,
  isRewriting,
}) => (
  <div className="flex flex-col w-full">
    {label && <label className="mb-1 font-semibold text-white">{label}</label>}
    <textarea
      className={`border p-2 text-black ${className || ''}`}
      value={value}
      onChange={onChange}
      name={name}
      placeholder={placeholder}
      rows={5}
    />
    <div className="md:flex items-start md:justify-between">
      <p>
        {note && <span className="text-bright-green">{note} </span>}
        {noteText}
      </p>
      {isShowAIButton && !isRewrite && (
        <button
          onClick={onRewrite}
          disabled={isRewriting}
          className="relative inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-bright-green via-dark-green to-dark-green
             border border-transparent transition-all duration-200
             hover:from-green-500 hover:to-lime-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="flex items-center justify-center w-full h-full px-5 py-2 bg-[#0f0f0f] rounded-full">
            {isRewriting ? (
              <>
                <svg
                  className="animate-spin h-4 w-4 mr-2 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Rewriting...
              </>
            ) : (
              <>
                <BsStars className="text-white text-md" />
                Write with AI
              </>
            )}
          </span>
        </button>
      )}
    
    </div>
  </div>
);

export default TextArea; 