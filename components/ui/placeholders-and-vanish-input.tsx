"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";

export function PlaceholdersAndVanishInput({
  placeholders,
  onChange,
  onSubmit,
}: {
  placeholders: string[];
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}) {
  const [currentPlaceholder, setCurrentPlaceholder] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPlaceholder((prev) => (prev + 1) % placeholders.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [placeholders.length]);

  const [value, setValue] = useState("");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    if (onChange) {
      onChange(e);
    }
  };

  return (
    <form
      className="w-full relative max-w-2xl mx-auto bg-[#0B1220] h-12 rounded-2xl overflow-hidden shadow-xl border border-[#223356] transition duration-200 focus-within:border-[#2DE1C2]"
      onSubmit={onSubmit}
    >
      <input
        onChange={handleInputChange}
        value={value}
        type="text"
        className="w-full relative text-sm sm:text-base z-20 border-none bg-transparent text-white placeholder:text-slate-400 h-full pl-10 pr-24 rounded-2xl focus:outline-none focus:ring-0 font-mono"
      />

      <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none z-20 text-[#2DE1C2]">
        <Search className="w-4 h-4" />
      </div>

      <div className="absolute inset-0 flex items-center rounded-2xl pointer-events-none">
        <AnimatePresence mode="wait">
          {!value && (
            <motion.p
              initial={{
                y: 5,
                opacity: 0,
              }}
              key={`current-placeholder-${currentPlaceholder}`}
              animate={{
                y: 0,
                opacity: 1,
              }}
              exit={{
                y: -5,
                opacity: 0,
              }}
              transition={{
                duration: 0.3,
                ease: "linear",
              }}
              className="text-slate-400 text-xs sm:text-sm font-normal pl-10 text-left w-[calc(100%-2rem)] truncate font-mono"
            >
              {placeholders[currentPlaceholder]}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}
