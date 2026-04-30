import { motion } from "framer-motion";

export function WaxSeal({ className, isSpinning = false }: { className?: string, isSpinning?: boolean }) {
  return (
    <motion.div 
      className={`relative inline-block ${className}`}
      animate={isSpinning ? { rotate: 360 } : { rotate: 0 }}
      transition={isSpinning ? { duration: 4, repeat: Infinity, ease: "linear" } : undefined}
    >
      <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Outer rugged seal */}
        <path d="M60 5C64.5 5 68 8.5 73 9.5C78 10.5 83 8 87.5 11C92 14 93.5 19 97 23.5C100.5 28 106 31 108.5 36C111 41 109.5 46.5 111 51.5C112.5 56.5 116 62 115 67C114 72 109.5 76 107.5 81C105.5 86 106 92 102 96C98 100 92 101.5 87 104C82 106.5 78 111.5 72.5 112C67 112.5 62 109 57 109C52 109 46.5 112 41 110.5C35.5 109 32.5 104 28 101C23.5 98 18 97.5 15 92.5C12 87.5 14 82 12.5 77C11 72 7 67 7 62C7 57 11 52.5 12.5 47.5C14 42.5 11 37.5 14 32.5C17 27.5 22.5 26 26.5 22C30.5 18 32 13 37 10C42 7 47 9.5 52 8C57 6.5 59.5 5 60 5Z" fill="#990000" stroke="#4A0000" strokeWidth="2"/>
        
        {/* Inner raised rim */}
        <circle cx="60" cy="60" r="42" stroke="#660000" strokeWidth="4" fill="none"/>
        <circle cx="60" cy="60" r="38" stroke="#CC0000" strokeWidth="2" fill="#880000"/>
        
        {/* Sigil: Eye of Cassandra */}
        <path d="M38 60 C45 45 75 45 82 60 C75 75 45 75 38 60 Z" stroke="#FFD700" strokeWidth="2" fill="none"/>
        <circle cx="60" cy="60" r="8" fill="#FFD700"/>
        <path d="M60 45 L60 35 M60 75 L60 85 M42 45 L35 38 M78 45 L85 38 M42 75 L35 82 M78 75 L85 82" stroke="#FFD700" strokeWidth="2"/>
      </svg>
      {/* Gloss reflection overlay */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/10 to-transparent mix-blend-overlay"></div>
    </motion.div>
  );
}
