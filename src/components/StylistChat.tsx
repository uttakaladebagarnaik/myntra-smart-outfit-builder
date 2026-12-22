import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Send, X } from 'lucide-react';
import { PRODUCT_MAP } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { Product, StylistMessage } from '../types';
import { formatINR } from '../utils/format';
import { generateStylistReply } from '../utils/stylistEngine';
import { ProductImage } from './ProductImage';
import { DRAWER_SPRING, EDITORIAL_EASE, FADE_TRANSITION } from '../utils/motion';

const QUICK_PROMPTS = [
  'Office look under ₹3,000',
  'Party outfit',
  'Weekend casual',
  'Festive ethnic under ₹4,500',
];

const INITIAL_MESSAGE: StylistMessage = {
  id: 'welcome',
  sender: 'bot',
  text: 'Welcome to Style Help. Tell me an occasion and budget — like "Office look under ₹3,000" or "Party outfit" — and I will build a 3-piece pairing.',
  timestamp: 'Now',
};

function StylistAvatar({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Warm ivory studio backdrop */}
      <circle cx="32" cy="32" r="32" fill="#F7F5F2" />

      {/* Tailored obsidian blazer shoulders */}
      <path
        d="M11 64C12.8 50.6 20.6 44.5 32 44.5C43.4 44.5 51.2 50.6 53 64H11Z"
        fill="#0B0B0D"
      />
      {/* Crisp ivory blouse V-neck */}
      <path d="M25.5 45.2L32 56.5L38.5 45.2H25.5Z" fill="#FAF9F7" />
      {/* Subtle crimson editorial scarf / lapel accent */}
      <path d="M29.2 46.8L32 51.2L34.8 46.8L32 48.2L29.2 46.8Z" fill="#FF3F6C" />
      {/* Refined blazer lapels */}
      <path d="M24 45.5L32 58L27.5 44.8L24 45.5Z" fill="#1E1E22" />
      <path d="M40 45.5L32 58L36.5 44.8L40 45.5Z" fill="#1E1E22" />

      {/* Neck */}
      <path d="M28.2 38.5H35.8V46.2C34.6 47.4 29.4 47.4 28.2 46.2V38.5Z" fill="#DFB8A0" />
      {/* Neck shadow */}
      <path d="M28.2 38.5H35.8V41.5C33.4 42.6 30.6 42.6 28.2 41.5V38.5Z" fill="#CFA389" />

      {/* Editorial dark sculpted hair back */}
      <path
        d="M18.5 30C18.5 18.8 24.4 12.2 32 12.2C39.6 12.2 45.5 18.8 45.5 30C45.5 37.2 43.2 41.8 40.5 43.5H23.5C20.8 41.8 18.5 37.2 18.5 30Z"
        fill="#0B0B0D"
      />

      {/* Minimalist face contour */}
      <path
        d="M22.5 27.5C22.5 20.8 26.6 17.5 32 17.5C37.4 17.5 41.5 20.8 41.5 27.5C41.5 34.4 37.2 40.2 32 40.2C26.8 40.2 22.5 34.4 22.5 27.5Z"
        fill="#E8C6B0"
      />

      {/* Sleek swept side bangs */}
      <path
        d="M21.8 25.5C22.6 17.6 27.2 14 33.4 14.5C37.5 14.8 40.8 17.6 41.8 22.5C38.6 19.6 34.2 18.8 29.5 20.8C26.1 22.2 23.6 24.1 21.8 25.5Z"
        fill="#0B0B0D"
      />

      {/* Tiny crimson drop earrings */}
      <circle cx="21.9" cy="31.5" r="1.4" fill="#FF3F6C" />
      <circle cx="42.1" cy="31.5" r="1.4" fill="#FF3F6C" />

      {/* Minimal chic editorial sunglasses / brow line */}
      <rect x="24.4" y="25.8" width="6.4" height="4.2" rx="1.6" fill="#0B0B0D" />
      <rect x="33.2" y="25.8" width="6.4" height="4.2" rx="1.6" fill="#0B0B0D" />
      <path d="M30.8 27.4H33.2" stroke="#0B0B0D" strokeWidth="1.4" strokeLinecap="round" />
      {/* Subtle lens sheen */}
      <path d="M25.8 26.9L27.2 29" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="0.9" strokeLinecap="round" />
      <path d="M34.6 26.9L36 29" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="0.9" strokeLinecap="round" />

      {/* Understated crimson lip */}
      <path
        d="M29.4 34.6C30.4 35.4 33.6 35.4 34.6 34.6"
        stroke="#FF3F6C"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function StylistChat() {
  const { loadOutfitIds } = useStore();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<StylistMessage[]>([INITIAL_MESSAGE]);
  const [isTyping, setIsTyping] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, open]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const sendPrompt = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMsg: StylistMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    timerRef.current = window.setTimeout(() => {
      const reply = generateStylistReply(trimmed);
      setMessages((prev) => [...prev, reply]);
      setIsTyping(false);
    }, 420);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendPrompt(input);
  };

  return (
    <>
      {/* Minimal Fashion-Editorial Stylist Avatar Button + Hover Tooltip */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
        className="group fixed bottom-6 right-6 z-50 flex items-center gap-3"
      >
        {/* Slide-out "Ask Stylist" Pill Tooltip on Hover */}
        <span className="pointer-events-none hidden translate-x-2 whitespace-nowrap rounded-full border border-white/15 bg-[#0B0B0D] px-3.5 py-2 text-xs font-semibold tracking-[0.04em] text-white opacity-0 shadow-lg transition-all duration-200 ease-out group-hover:translate-x-0 group-hover:opacity-100 sm:inline-flex">
          Ask Stylist
        </span>

        {/* Gentle Idle Breathing/Float Circular Badge */}
        <motion.button
          type="button"
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          whileHover={{ y: -6, scale: 1.05, transition: { duration: 0.22, ease: EDITORIAL_EASE } }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setOpen(true)}
          aria-label="Ask Stylist"
          className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[#0B0B0D] bg-[#F7F5F2] p-0.5 shadow-[0_12px_28px_rgba(11,11,13,0.28)] transition-colors hover:border-[#FF3F6C] will-change-transform"
        >
          <StylistAvatar className="h-full w-full rounded-full" />
          {/* Crisp online status dot */}
          <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full bg-[#059669] ring-2 ring-[#F7F5F2]" />
        </motion.button>
      </motion.div>

      {/* Upgraded Style Help Side Drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="stylist-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={FADE_TRANSITION}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-50 bg-[#0B0B0D]/60 backdrop-blur-sm"
              aria-hidden="true"
            />

            <motion.aside
              key="stylist-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Style Help"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={DRAWER_SPRING}
              className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-[400px] flex-col bg-[#F7F5F2] shadow-2xl"
            >
              {/* Crisp Dark Header Bar with Avatar Badge & Online Status Dot */}
              <div className="flex items-center justify-between border-b border-white/10 bg-[#0B0B0D] px-5 py-4 text-white">
                <div className="flex items-center gap-3">
                  <div className="relative h-10 w-10 shrink-0 rounded-full border border-white/25 bg-[#F7F5F2] p-[1px]">
                    <StylistAvatar className="h-full w-full rounded-full" />
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-[#059669] ring-2 ring-[#0B0B0D]" />
                  </div>
                  <div className="leading-tight">
                    <h2 className="font-display text-base font-extrabold tracking-wide text-white">
                      Style Help
                    </h2>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-neutral-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
                      Online
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Style Help"
                  className="rounded-full border border-white/10 p-1.5 text-neutral-400 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Message Feed */}
              <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
                {messages.map((msg) => {
                  const isUser = msg.sender === 'user';
                  const rec = msg.recommendation;
                  const recItems = rec
                    ? [
                        PRODUCT_MAP[rec.topId],
                        PRODUCT_MAP[rec.bottomId],
                        PRODUCT_MAP[rec.footwearOrAccessoryId],
                      ].filter((p): p is Product => Boolean(p))
                    : [];

                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                      className={isUser ? 'flex flex-col items-end' : 'flex flex-col items-start'}
                    >
                      <div
                        className={
                          isUser
                            ? 'max-w-[82%] rounded-2xl rounded-br-sm bg-[#0B0B0D] px-4 py-2.5 text-xs font-medium leading-relaxed text-white shadow-sm'
                            : 'max-w-[92%] rounded-2xl rounded-bl-sm border border-neutral-200 bg-white px-4 py-3 text-xs leading-relaxed text-[#0B0B0D] shadow-sm'
                        }
                      >
                        {msg.text}
                      </div>
                      <span className="mt-1 px-1 text-[10px] text-neutral-400">
                        {msg.timestamp}
                      </span>

                      {/* Recommendation Preview Cards */}
                      {rec && (
                        <div className="mt-2.5 w-full overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                          <div className="flex items-center justify-between border-b border-neutral-100 bg-[#0B0B0D] px-4 py-2.5 text-white">
                            <div>
                              <p className="text-xs font-extrabold">{rec.title}</p>
                              <p className="text-[10px] font-semibold text-emerald-400">
                                {rec.occasion} &bull; 10% bundle off
                              </p>
                            </div>
                            <div className="text-right tabular-nums">
                              <p className="text-sm font-extrabold text-white">
                                {formatINR(rec.discountedPrice)}
                              </p>
                              <p className="text-[10px] text-neutral-400 line-through">
                                {formatINR(rec.totalPrice)}
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-2 p-3">
                            {recItems.map((p) => (
                              <div
                                key={p.id}
                                className="overflow-hidden rounded-xl border border-neutral-100 bg-[#F7F5F2]"
                              >
                                <div className="aspect-[3/4] overflow-hidden bg-neutral-100">
                                  <ProductImage src={p.image} alt={p.name} />
                                </div>
                                <div className="px-2 py-1.5">
                                  <p className="truncate text-[10px] font-bold text-[#0B0B0D]">
                                    {p.brand}
                                  </p>
                                  <p className="text-[10px] font-extrabold tabular-nums text-[#FF3F6C]">
                                    {formatINR(p.price)}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="px-3 pb-3">
                            <p className="mb-2.5 text-[11px] leading-relaxed text-neutral-600">
                              {rec.note}
                            </p>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() => {
                                loadOutfitIds({
                                  top: rec.topId,
                                  bottom: rec.bottomId,
                                  footwearOrAccessory: rec.footwearOrAccessoryId,
                                });
                                setOpen(false);
                              }}
                              className="w-full rounded-xl bg-[#FF3F6C] py-2.5 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-sm transition-colors hover:bg-[#E62E59]"
                            >
                              Load in Builder
                            </motion.button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                })}

                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-neutral-200 bg-white px-4 py-2.5 text-[11px] font-medium text-neutral-500 shadow-sm"
                  >
                    <span>Curating outfit</span>
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                        className="h-1.5 w-1.5 rounded-full bg-[#FF3F6C]"
                      />
                    ))}
                  </motion.div>
                )}
                <div ref={endRef} />
              </div>

              {/* Styled Quick-Prompt Chips */}
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-neutral-200 bg-white px-4 py-3">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isTyping}
                    onClick={() => sendPrompt(prompt)}
                    className="shrink-0 rounded-full border border-neutral-200 bg-[#F7F5F2] px-3 py-1.5 text-[11px] font-bold text-[#0B0B0D] transition-colors hover:border-[#FF3F6C] hover:bg-[#FF3F6C]/5 hover:text-[#FF3F6C] disabled:opacity-40"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Sleek Input Box & Rounded Send Button */}
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 border-t border-neutral-200 bg-white p-3.5"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask for an occasion & budget..."
                  className="min-w-0 flex-1 rounded-full border border-neutral-200 bg-[#F7F5F2] px-4 py-2.5 text-xs font-medium text-[#0B0B0D] placeholder-neutral-400 outline-none transition-colors focus:border-[#0B0B0D] focus:bg-white"
                />
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.92 }}
                  disabled={isTyping}
                  aria-label="Send message"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FF3F6C] text-white shadow-sm transition-colors hover:bg-[#E62E59] disabled:opacity-40"
                >
                  <Send className="h-4 w-4" />
                </motion.button>
              </form>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
