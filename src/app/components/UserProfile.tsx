"use client";

import React from "react";
import { CgProfile } from "react-icons/cg";

interface UserProfileProps {
  userid: string;
  username: string;
  fullName?: string;
  email: string;
  showDeleteButton?: boolean;
  onDelete?: () => void;
}

const UserProfile = ({ userid, username, fullName, email, showDeleteButton, onDelete }: UserProfileProps) => (
  <div className="">
    {/* ...existing profile UI... */}
    <div className="flex items-center gap-2">
      <div>
        <CgProfile className="w-12 h-12 text-gray-200" />
      </div>
      <div>
        <div className="font-bold text-bright-green text-lg">{username}</div>
        <div className="text-white text-sm">{email}</div>
          {showDeleteButton && (
      <button
        onClick={onDelete}
        className="bg-red-700 text-white px-2 py-1 text-xs rounded mt-2"
      >
        Delete User
      </button>
    )}
      </div>
    </div>
  
  </div>
);

export default UserProfile; 