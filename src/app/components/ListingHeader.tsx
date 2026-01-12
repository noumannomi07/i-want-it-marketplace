'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import { IoArrowBackSharp } from 'react-icons/io5';

interface NavButton {
  icon: React.ReactNode;
  label: string;
  route: string;
}

interface ListingHeaderProps {
  heading: string;
  buttons: NavButton[];
}

const ListingHeader: React.FC<ListingHeaderProps> = ({ heading, buttons }) => {
  const router = useRouter();

  return (
    <div className="flex items-center justify-between  py-3  w-full">

      <button

        onClick={() => {
          if (window.history.length > 1) {
            router.back();
          } else {
            router.push('/');
          }
        }}
        className="rounded-md cursor-pointer bg-bright-green p-2 z-50 border border-transparent text-center text-sm text-black transition-all shadow-sm hover:shadow-lg focus:bg-dark-green focus:shadow-none active:bg-dark-green hover:bg-dark-green active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
        aria-label="Go Back"
      >
        <IoArrowBackSharp />
      </button>
      <h1 className="flex-1 text-center text-xl lg:text-4xl font-bold text-white -ml-12">{heading}</h1>
      <div className="flex gap-2">
        {buttons.map((btn, idx) => (
          <button
            key={idx}
            onClick={() => router.push(btn.route)}
            className="bg-[var(--bright-green)] p-2 rounded-md flex items-center justify-center"
            aria-label={btn.label}
          >
            {btn.icon}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ListingHeader; 