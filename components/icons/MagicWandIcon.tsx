import React from 'react';

const MagicWandIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M15 4V2" />
    <path d="M15 10V8" />
    <path d="M12.5 7.5L11 6" />
    <path d="M18 10l-1.5-1.5" />
    <path d="M20 4l-1.5 1.5" />
    <path d="M12.5 16.5L11 18" />
    <path d="m5 12 1.5 1.5" />
    <path d="m2 17 1.5 1.5" />
    <path d="M15 22v-4.5" />
    <path d="M10 17l-5 5" />
    <path d="M10 7L2 15" />
  </svg>
);

export default MagicWandIcon;
