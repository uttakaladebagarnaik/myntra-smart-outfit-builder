import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, Send, X } from 'lucide-react';
import { PRODUCT_MAP } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { Product, StylistMessage } from '../types';
import { formatINR } from '../utils/format';
import { generateStylistReply } from '../utils/stylistEngine';
import { ProductImage } from './ProductImage';
import { DRAWER_SPRING, FADE_TRANSITION } from '../utils/motion';

const QUICK_PROMPTS = [
  'Office look under ₹3,000',
  'Weekend casual',
  'Festive ethnic under ₹4,500',
  'Evening party look',
];

const INITIAL_MESSAGE: StylistMessage = {
  id: 'welcome',
  sender: 'bot',
  text: 'Tell me an occasion and budget — e.g. "Office look under ₹3,000" or "Weekend casual" — and I will pull together a 3-piece outfit.',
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
    }, 380);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendPrompt(input);
  };

  return (
    <>
      <motion.button
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(true)}
        aria-label="Open Style Help"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0B0B0D] px-5 py-3 text-xs font-bold tracking-wide text-white shadow-xl transition-colors hover:border-[#FF3F6C] hover:bg-[#FF3F6C]"
      >
        <MessageSquare className="h-4 w-4" />
        <span>Style Help</span>
      </motion.button>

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
              className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-sm flex-col bg-[#F7F5F2] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 bg-[#0B0B0D] px-6 py-4 text-white">
                <div>
                  <h2 className="font-display text-lg font-extrabold">Style Help</h2>
                  <p className="text-xs text-neutral-400">Outfit pairings by budget</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Style Help"
                  className="rounded-full p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-5">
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
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={FADE_TRANSITION}
                      className={isUser ? 'flex justify-end' : 'flex flex-col items-start'}
                    >
                      <div
                        className={
                          isUser
                            ? 'max-w-[82%] rounded-2xl rounded-br-md bg-[#0B0B0D] px-3.5 py-2.5 text-xs leading-relaxed text-white'
                            : 'max-w-[92%] rounded-2xl rounded-bl-md border border-neutral-200 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#0B0B0D] shadow-sm'
                        }
                      >
                        {msg.text}
                      </div>

                      {rec && (
                        <div className="mt-2.5 w-full overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                          <div className="flex items-center justify-between border-b border-neutral-100 bg-[#F7F5F2] px-3.5 py-2.5">
                            <div>
                              <p className="text-xs font-extrabold text-[#0B0B0D]">{rec.title}</p>
                              <p className="text-[10px] font-bold text-[#059669]">
                                {rec.occasion} &bull; 10% bundle off
                              </p>
                            </div>
                            <div className="text-right tabular-nums">
                              <p className="text-xs font-extrabold text-[#0B0B0D]">
                                {formatINR(rec.discountedPrice)}
                              </p>
                              <p className="text-[10px] text-neutral-400 line-through">
                                {formatINR(rec.totalPrice)}
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-1.5 p-2.5">
                            {recItems.map((p) => (
                              <div key={p.id} className="overflow-hidden rounded-xl bg-neutral-100">
                                <div className="aspect-[3/4] overflow-hidden">
                                  <ProductImage src={p.image} alt={p.name} />
                                </div>
                                <p className="truncate px-1.5 py-1 text-[10px] font-semibold text-[#0B0B0D]">
                                  {p.brand}
                                </p>
                              </div>
                            ))}
                          </div>

                          <div className="px-3.5 pb-3.5">
                            <p className="text-[11px] leading-relaxed text-neutral-600">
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
                              className="mt-3 w-full rounded-xl bg-[#FF3F6C] py-2.5 text-[11px] font-extrabold uppercase tracking-wider text-white transition hover:bg-[#E62E59]"
                            >
                              Load Look
                            </motion.button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                })}

                {isTyping && (
                  <p className="text-xs font-medium text-neutral-500">Finding a pairing...</p>
                )}
                <div ref={endRef} />
              </div>

              <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-neutral-200 bg-white px-4 py-3">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isTyping}
                    onClick={() => sendPrompt(prompt)}
                    className="shrink-0 rounded-full border border-neutral-200 bg-[#F7F5F2] px-3 py-1.5 text-[11px] font-bold text-[#0B0B0D] transition hover:border-[#0B0B0D] disabled:opacity-40"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 border-t border-neutral-200 bg-white p-3.5"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Describe occasion & budget..."
                  className="min-w-0 flex-1 rounded-xl border border-neutral-200 bg-[#F7F5F2] px-3 py-2.5 text-xs text-[#0B0B0D] outline-none focus:border-[#0B0B0D] focus:bg-white"
                />
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.92 }}
                  disabled={isTyping}
                  aria-label="Send"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0B0B0D] text-white transition hover:bg-[#FF3F6C] disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" />
                </motion.button>
              </form>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
