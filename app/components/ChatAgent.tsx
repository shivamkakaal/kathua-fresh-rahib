"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useRef, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function ChatAgent() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [localInput, setLocalInput] = useState("");
  const { 
    messages, 
    sendMessage, 
    status, 
    error, 
    setMessages 
  } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
  });

  const isLoading = status === "submitted" || status === "streaming";

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = localInput.trim();
    if (!val || isLoading) return;
    
    setLocalInput("");
    await sendMessage({
      text: val,
    });
  };

  // Helper to extract text content from a message (handles both v6 parts and legacy content)
  const getMessageText = (m: any): string => {
    // v6 format: message.parts array
    if (m.parts && Array.isArray(m.parts)) {
      return m.parts
        .filter((part: any) => part.type === "text")
        .map((part: any) => part.text)
        .join("");
    }
    // Legacy fallback
    if (m.content) return m.content;
    return "";
  };

  // Auto-scroll to latest message
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Welcome message on first interaction/open to avoid hydration mismatch
  useEffect(() => {
    if (isMounted && isOpen && messages.length === 0) {
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          parts: [
            {
              type: "text",
              text: "Namaste! 🌿 I'm your Kathua Fresh assistant. Ask me about our fresh produce, delivery timings, or anything else I can help you with today! 🥭",
            },
          ],
        } as any,
      ]);
    }
  }, [isOpen, messages.length, setMessages, isMounted]);

  if (!isMounted) return null;

  return (
    <>
      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-24 right-4 z-50 w-[340px] sm:w-[380px] flex flex-col"
            style={{ maxHeight: "calc(100vh - 120px)" }}
          >
            <div
              className="flex flex-col rounded-2xl overflow-hidden shadow-2xl border border-green-100"
              style={{ maxHeight: "560px", background: "#fff" }}
            >
              {/* Header */}
              <div
                className="flex items-center gap-3 px-4 py-3 flex-shrink-0"
                style={{
                  background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
                }}
              >
                <div className="relative">
                  <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-lg">
                    🌿
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-300 rounded-full border-2 border-white"></span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold text-sm leading-tight">Kathua Fresh AI</p>
                  <p className="text-green-100 text-xs">Fresh help, always here ✨</p>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-white/70 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
                  aria-label="Close chat"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              {/* Messages */}
              <div
                className="flex-1 overflow-y-auto px-4 py-3 space-y-3"
                style={{ background: "#f9fafb", minHeight: "280px", maxHeight: "380px" }}
              >
                {messages.map((m: any) => {
                  const text = getMessageText(m);
                  if (!text) return null;
                  
                  return (
                    <div
                      key={m.id}
                      className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      {m.role === "assistant" && (
                        <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-xs mr-2 flex-shrink-0 mt-0.5">
                          🌿
                        </div>
                      )}
                      <div
                        className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                          m.role === "user"
                            ? "bg-green-600 text-white rounded-tr-sm"
                            : "bg-white text-gray-800 shadow-sm border border-gray-100 rounded-tl-sm"
                        }`}
                      >
                        <span>{text}</span>
                      </div>
                    </div>
                  );
                })}

                {/* Loading indicator */}
                {isLoading && !error && (
                  <div className="flex justify-start">
                    <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-xs mr-2 flex-shrink-0 mt-0.5">
                      🌿
                    </div>
                    <div className="bg-white border border-gray-100 shadow-sm rounded-2xl rounded-tl-sm px-4 py-3">
                      <div className="flex gap-1 items-center">
                        <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                        <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                        <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                      </div>
                    </div>
                  </div>
                )}

                {/* Error message display */}
                {error && (
                  <div className="flex justify-start">
                    <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center text-xs mr-2 flex-shrink-0 mt-0.5">
                      ⚠️
                    </div>
                    <div className="bg-red-50 border border-red-100 shadow-sm rounded-2xl rounded-tl-sm px-3 py-2 text-sm text-red-600 max-w-[80%]">
                      Oops! Something went wrong: {error.message || "Please try again later."} 
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form
                onSubmit={handleFormSubmit}
                className="flex items-center gap-2 px-3 py-3 border-t border-gray-100 bg-white flex-shrink-0"
              >
                <input
                  value={localInput}
                  onChange={(e) => setLocalInput(e.target.value)}
                  placeholder="Ask about fruits, delivery..."
                  className="flex-1 text-sm bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-green-400 focus:bg-white transition-all placeholder-gray-400"
                  disabled={isLoading}
                  autoComplete="off"
                />
                <button
                  type="submit"
                  disabled={isLoading || !localInput.trim()}
                  className="w-9 h-9 rounded-xl flex items-center justify-center transition-all flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ background: "linear-gradient(135deg, #16a34a, #15803d)" }}
                  aria-label="Send message"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle FAB */}
      <motion.button
        onClick={() => setIsOpen((prev) => !prev)}
        className="fixed bottom-6 right-24 z-50 w-14 h-14 rounded-full flex items-center justify-center shadow-lg shadow-green-600/30 focus:outline-none"
        style={{
          background: isOpen
            ? "linear-gradient(135deg, #15803d, #166534)"
            : "linear-gradient(135deg, #16a34a, #15803d)",
        }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.93 }}
        aria-label={isOpen ? "Close AI chat" : "Open AI chat assistant"}
        title="Chat with Kathua Fresh AI"
      >
        <AnimatePresence mode="wait" initial={false}>
          {isOpen ? (
            <motion.svg
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </motion.svg>
          ) : (
            <motion.svg
              key="chat"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.15 }}
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="white"
            >
              <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z" />
              <circle cx="8" cy="11" r="1" fill="rgba(255,255,255,0.7)" />
              <circle cx="12" cy="11" r="1" fill="rgba(255,255,255,0.7)" />
              <circle cx="16" cy="11" r="1" fill="rgba(255,255,255,0.7)" />
            </motion.svg>
          )}
        </AnimatePresence>

        {/* Pulse ring when closed */}
        {!isOpen && (
          <span className="absolute inset-0 rounded-full animate-ping opacity-20 bg-green-400" />
        )}
      </motion.button>
    </>
  );
}
