import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, Send, Sparkles, X } from 'lucide-react';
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
      {/* Sleek Floating Pill Trigger */}
      <motion.button
        type="button"
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
        onClick={() => setOpen(true)}
        aria-label="Open Style Help"
        className="fixed bottom-6 right-6 z-50 inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full border border-white/20 bg-[#0B0B0D] px-5 py-3 text-xs font-bold tracking-[0.04em] text-white shadow-[0_12px_28px_rgba(11,11,13,0.28)] transition-colors hover:border-[#FF3F6C]/60"
      >
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FF3F6C]/15 text-[#FF3F6C]">
          <Sparkles className="h-3 w-3" />
        </span>
        <span>Style Help</span>
        <MessageSquare className="h-3.5 w-3.5 text-neutral-400" />
      </motion.button>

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
                  <div className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-[#FF3F6C]">
                    <Sparkles className="h-4.5 w-4.5" />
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
