import React from 'react'

export interface BrandLogoProps {
  name: string
  className?: string
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ name, className = 'w-7 h-7' }) => {
  switch (name.toLowerCase()) {
    case 'monster energy':
      return (
        <div className={`${className} bg-black rounded-full flex items-center justify-center p-1.5 shadow-sm`}>
          {/* Monster green M claw */}
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full text-[#00FF38] stroke-current stroke-[2.5]" strokeLinecap="round">
            <path d="M6 18V6l3 7 3-7v12" />
          </svg>
        </div>
      )
    case 'nike':
      return (
        <div className={`${className} bg-black rounded-full flex items-center justify-center p-1.5 shadow-sm`}>
          {/* Nike Swoosh */}
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full text-white">
            <path d="M21.707 5.293c-.276-.276-.713-.306-1.025-.072C18.118 7.126 13.906 9 9.5 9c-3.5 0-6.1-1.2-7.2-2.1-.3-.2-.7-.1-.9.2-.2.3-.1.7.2.9C3.1 9.4 6.2 11 10 11c4.8 0 9.4-2 11.9-4.7.3-.3.2-.8-.1-1.007z" />
          </svg>
        </div>
      )
    case 'pepsi':
    case 'pepsico':
      return (
        <div className={`${className} bg-white rounded-full flex items-center justify-center p-0.5 shadow-sm border border-black/10 overflow-hidden`}>
          {/* Pepsi Yin-Yang Globe */}
          <svg viewBox="0 0 32 32" className="w-full h-full">
            <circle cx="16" cy="16" r="15" fill="#004B93" />
            <path d="M1 16 A 15 15 0 0 1 31 16 Q 23 23 16 16 Q 9 9 1 16 Z" fill="#E31B23" />
            <path d="M1 16 A 15 15 0 0 0 31 16 Q 23 23 16 16 Q 9 9 1 16 Z" fill="#FFFFFF" />
          </svg>
        </div>
      )
    case 'sprite':
      return (
        <div className={`${className} bg-[#008B47] rounded-full flex items-center justify-center p-1 shadow-sm`}>
          {/* Sprite lemon/lime icon */}
          <svg viewBox="0 0 24 24" className="w-full h-full" fill="none">
            <ellipse cx="12" cy="12" rx="7" ry="5" fill="#FFE500" />
            <path d="M7 11c1-3 5-5 8-4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      )
    case 'instagram':
      return (
        <div className={`${className} bg-gradient-to-tr from-[#FFDC80] via-[#FD1D1D] to-[#833AB4] rounded-full flex items-center justify-center p-1.5 shadow-sm text-white`}>
          {/* Instagram glyph */}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
            <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
          </svg>
        </div>
      )
    case 'tiktok':
      return (
        <div className={`${className} bg-black rounded-full flex items-center justify-center p-1.5 shadow-sm text-white`}>
          {/* TikTok musical note */}
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
            <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.16 1.18 2.09 2.35 2.3 1.12.23 2.34-.14 3.09-.98.54-.58.82-1.36.84-2.15.06-4.59.03-9.18.04-13.77.01-.13 0-.27 0-.4z" />
          </svg>
        </div>
      )
    default:
      return (
        <div className={`${className} bg-stone-900 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-sm`}>
          {name.charAt(0).toUpperCase()}
        </div>
      )
  }
}
