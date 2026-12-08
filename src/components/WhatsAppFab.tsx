"use client";
import { motion } from "framer-motion";
import { STORE, waLink } from "@/lib/store";

export default function WhatsAppFab() {
  return (
    <motion.a href={waLink("Hi NM Collections! I'd like to know more about your latest collection.")} target="_blank" rel="noopener noreferrer"
      aria-label={`Chat on WhatsApp ${STORE.phoneDisplay}`}
      initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 3, type: "spring" }}
      className="fixed bottom-5 right-5 z-[45] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_40px_-10px_rgba(37,211,102,.7)]">
      <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366]/40" />
      <svg viewBox="0 0 24 24" className="relative h-7 w-7" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 0 1 12 2.2a9.8 9.8 0 0 1 0 19.6zm0-21.6A11.8 11.8 0 0 0 1.9 17.9L.2 24l6.3-1.6A11.8 11.8 0 1 0 12 .2z"/></svg>
    </motion.a>
  );
}
