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
  text: 'Share an occasion and budget — for example, "Office look under ₹3,000" or "Weekend casual" — and I will assemble a three-piece look from the collection.',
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
      {/* Minimal Monochrome Floating Pill */}
      <motion.button
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen(true)}
        aria-label="Open Style Help"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-[#141414] bg-[#141414] px-4 py-2.5 text-xs font-medium tracking-[0.04em] text-[#FAF9F7] shadow-sm transition-colors hover:border-[#E11D48] hover:bg-[#E11D48]"
      >
        <MessageSquare className="h-3.5 w-3.5" />
        <span>Style Help</span>
      </motion.button>

      {/* Crisp Side Drawer */}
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
              className="fixed inset-0 z-50 bg-black/35"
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
              className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-sm flex-col bg-[#FAF9F7] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-neutral-200/80 bg-white px-6 py-4">
                <div>
                  <h2 className="font-editorial text-2xl leading-none text-[#141414]">
                    Style Help
                  </h2>
                  <p className="mt-1 text-xs text-[#6B6B6B]">Curated pairings on demand</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Style Help"
                  className="p-1 text-[#6B6B6B] transition-colors hover:text-[#141414]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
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
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={FADE_TRANSITION}
                      className={isUser ? 'flex justify-end' : 'flex flex-col items-start'}
                    >
                      <div
                        className={
                          isUser
                            ? 'max-w-[82%] bg-[#141414] px-3.5 py-2 text-xs leading-relaxed text-white'
                            : 'max-w-[92%] border border-neutral-200/80 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#141414]'
                        }
                      >
                        {msg.text}
                      </div>

                      {rec && (
                        <div className="mt-2.5 w-full border border-neutral-200/80 bg-white">
                          <div className="flex items-center justify-between border-b border-neutral-100 px-3.5 py-2.5">
                            <div>
                              <p className="font-editorial text-lg leading-none text-[#141414]">
                                {rec.title}
                              </p>
                              <p className="mt-0.5 text-[10px] text-[#0F766E]">
                                {rec.occasion} · 10% bundle applied
                              </p>
                            </div>
                            <div className="text-right tabular-nums">
                              <p className="text-xs font-semibold text-[#141414]">
                                {formatINR(rec.discountedPrice)}
                              </p>
                              <p className="text-[10px] text-[#6B6B6B] line-through">
                                {formatINR(rec.totalPrice)}
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-px bg-neutral-200/80">
                            {recItems.map((p) => (
                              <div key={p.id} className="bg-white">
                                <div className="aspect-[3/4] overflow-hidden bg-neutral-100">
                                  <ProductImage src={p.image} alt={p.name} />
                                </div>
                                <p className="truncate px-1.5 py-1 text-[10px] text-[#6B6B6B]">
                                  {p.brand}
                                </p>
                              </div>
                            ))}
                          </div>

                          <div className="p-3.5">
                            <p className="text-[11px] leading-relaxed text-[#6B6B6B]">{rec.note}</p>
                            <button
                              type="button"
                              onClick={() => {
                                loadOutfitIds({
                                  top: rec.topId,
                                  bottom: rec.bottomId,
                                  footwearOrAccessory: rec.footwearOrAccessoryId,
                                });
                                setOpen(false);
                              }}
                              className="mt-3 w-full bg-[#141414] py-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#E11D48]"
                            >
                              Load Look
                            </button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                })}

                {isTyping && (
                  <p className="text-[11px] text-[#6B6B6B]">Putting together a pairing...</p>
                )}
                <div ref={endRef} />
              </div>

              {/* Quick-Tap Prompt Chips */}
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-neutral-200/80 bg-white px-5 py-3">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isTyping}
                    onClick={() => sendPrompt(prompt)}
                    className="shrink-0 rounded-full border border-neutral-200/80 bg-[#FAF9F7] px-3 py-1 text-[11px] font-medium text-[#141414] transition-colors hover:border-[#141414] disabled:opacity-40"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 border-t border-neutral-200/80 bg-white p-3.5"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Describe an occasion and budget..."
                  className="min-w-0 flex-1 border border-neutral-200/80 bg-[#FAF9F7] px-3 py-2 text-xs text-[#141414] outline-none focus:border-[#141414] focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={isTyping}
                  aria-label="Send"
                  className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#141414] text-white transition-colors hover:bg-[#E11D48] disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
