import React from "react";
import {
  FacebookMessengerIcon,
  FacebookShareButton,
  TwitterShareButton,
  WhatsappIcon,
  WhatsappShareButton,
  FacebookIcon,
  XIcon,
} from "react-share";
import { MdOutlineTextsms } from "react-icons/md";
import { IoLogoInstagram } from "react-icons/io5";

interface ShareProps {
  slug?: string;
}

export default function Share({ slug }: ShareProps) {
  const shareUrl = `${process.env.NEXT_PUBLIC_SHARE_LIVE_LINK}${slug}`;

  const sendAsSMS = () => {
    if (typeof window !== "undefined") {
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      if (isMobile) {
        window.location.href = `sms:?body=${encodeURIComponent(
          `Check out this listing: ${shareUrl}`
        )}`;
      } else {
        alert("On mobile devices, this would open your SMS app");
      }
    }
  };

  return (
    <>
      <h1 className="text-center text-bright-green mb-3 font-medium text-lg">Share Listing</h1>
      <div className="flex gap-2 items-center justify-center">

        <FacebookShareButton url={shareUrl} hashtag="#listing">
          <FacebookIcon size={30} round />
        </FacebookShareButton>

        <WhatsappShareButton url={shareUrl}>
          <WhatsappIcon size={30} round />
        </WhatsappShareButton>

        <button onClick={sendAsSMS} className="focus:outline-none">
          <div className="bg-[#25D366] h-7 w-7 flex justify-center items-center rounded-full">
            <MdOutlineTextsms className="text-white text-xl" />
          </div>
        </button>

        <a
          href={`https://www.instagram.com/direct/new/?text=${encodeURIComponent(
            "Here is a listing you might be interested in! " + shareUrl
          )}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <div className="h-7 w-7 flex justify-center items-center rounded-full bg-gradient-to-tr from-pink-500 via-red-500 to-yellow-500">

            <IoLogoInstagram className="text-white h-5 w-5" />
          </div>
        </a>

        <TwitterShareButton title="My Listing" url={shareUrl} hashtags={["listing"]}>
          <XIcon size={30} round />
        </TwitterShareButton>

        <a
          href={`https://www.messenger.com/new?link=${encodeURIComponent(shareUrl)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <FacebookMessengerIcon size={30} round />
        </a>

        <a
          href={`mailto:?subject=Check%20out%20this%20listing&body=${encodeURIComponent(
            shareUrl
          )}`}
        >
          <svg width="30" height="30" viewBox="0 0 50 51" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="25" cy="25.46" r="25" fill="url(#paint0_linear_311_690)" />
            <g clipPath="url(#clip0_311_690)">
              <path d="M20.8296 24.6498L12.5773 33.9202C12.5562 33.8269 12.5244 33.7366 12.5244 33.6344V17.2857C12.5244 17.1616 12.5591 17.0495 12.5906 16.9369L20.8296 24.6498ZM36.6205 16.1595C36.56 16.1459 36.5021 16.1167 36.4354 16.1167H13.5654C13.5021 16.1167 13.4455 16.1459 13.3813 16.1595L25.0005 27.0352L36.6205 16.1595ZM25.3324 28.2443C25.237 28.3355 25.1189 28.3799 25.0005 28.3799C24.8824 28.3799 24.7641 28.3355 24.6697 28.2443L21.6321 25.4017L13.3133 34.7445C13.3962 34.77 13.4775 34.8034 13.5654 34.8034H36.4354C36.5277 34.8034 36.608 34.77 36.6914 34.7445L28.3731 25.4017L25.3324 28.2443ZM29.1745 24.6498L37.4255 33.9191C37.4479 33.8258 37.4755 33.7356 37.4755 33.6344V17.2857C37.4755 17.1637 37.4453 17.0495 37.414 16.9374L29.1745 24.6498Z" fill="white" />
            </g>
            <defs>
              <linearGradient id="paint0_linear_311_690" x1="25" y1="0.459961" x2="25" y2="50.46" gradientUnits="userSpaceOnUse">
                <stop stopColor="#1749EC" />
                <stop offset="1" stopColor="#21CEFC" />
              </linearGradient>
              <clipPath id="clip0_311_690">
                <rect width="25" height="25" fill="white" transform="translate(12.5 12.96)" />
              </clipPath>
            </defs>
          </svg>
        </a>
      </div>
    </>
  );
}