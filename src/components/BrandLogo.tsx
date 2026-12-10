import React from "react";

export function BrandLogo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Location Pin outer */}
      <path
        d="M24 4C14.611 4 7 11.611 7 21C7 32.5 24 44 24 44C24 44 41 32.5 41 21C41 11.611 33.389 4 24 4Z"
        fill="#1D4ED8"
      />
      {/* Inner circle */}
      <circle cx="24" cy="20" r="10.5" fill="#FFFFFF" />
      {/* Magnifying glass lens */}
      <circle
        cx="22.5"
        cy="18.5"
        r="5.2"
        stroke="#1E3A8A"
        strokeWidth="2.4"
        fill="#EFF6FF"
      />
      {/* Magnifying glass handle */}
      <path
        d="M26.5 22.5L30.5 26.5"
        stroke="#1E3A8A"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
