import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, Send, X } from 'lucide-react';
import { PRODUCT_MAP } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { Product, StylistMessage } from '../types';
import { formatINR } from '../utils/format';
import { generateStylistReply } from '../utils/stylistEngine';
import { ProductImage } from './ProductImage';
import { DRAWER_TRANSITION, FADE_TRANSITION } from '../utils/motion';

const QUICK_PROMPTS = [
  'Party outfit under ₹3000',
  'Office wear look',
  'Festive ethnic under ₹4500',
  'Casual college outfit',
];

const INITIAL_MESSAGE: StylistMessage = {
  id: 'welcome',
  sender: 'bot',
  text: 'Tell me the occasion and budget you have in mind — for example, "party outfit under ₹3000" or "office wear" — and I will suggest a pairing from the catalog.',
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
    }, 450);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendPrompt(input);
  };

  return (
    <>
      {/* Minimal Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Ask a Stylist"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-neutral-900 bg-neutral-900 px-4 py-2.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-[#FF3F6C] hover:border-[#FF3F6C]"
      >
        <MessageSquare className="h-3.5 w-3.5" />
        <span>Ask a Stylist</span>
      </button>

      {/* Slide-In Style Help Drawer */}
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
              transition={DRAWER_TRANSITION}
              className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-sm flex-col bg-white shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
                <div>
                  <h2 className="text-sm font-semibold text-neutral-900">Style Help</h2>
                  <p className="text-xs text-neutral-500">Outfit pairings by occasion &amp; budget</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close style help"
                  className="p-1 text-neutral-500 transition-colors hover:text-neutral-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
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
                            ? 'max-w-[82%] bg-neutral-900 px-3.5 py-2 text-xs leading-relaxed text-white'
                            : 'max-w-[92%] border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-xs leading-relaxed text-neutral-700'
                        }
                      >
                        {msg.text}
                      </div>

                      {rec && (
                        <div className="mt-2.5 w-full border border-neutral-200 bg-white">
                          <div className="flex items-center justify-between border-b border-neutral-200 px-3 py-2">
                            <div>
                              <p className="text-xs font-semibold text-neutral-900">{rec.title}</p>
                              <p className="text-[10px] text-neutral-500">
                                {rec.occasion} · 10% bundle discount
                              </p>
                            </div>
                            <div className="text-right tabular-nums">
                              <p className="text-xs font-semibold text-neutral-900">
                                {formatINR(rec.discountedPrice)}
                              </p>
                              <p className="text-[10px] text-neutral-400 line-through">
                                {formatINR(rec.totalPrice)}
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-px bg-neutral-200">
                            {recItems.map((p) => (
                              <div key={p.id} className="bg-white">
                                <div className="aspect-[3/4] overflow-hidden bg-neutral-100">
                                  <ProductImage src={p.image} alt={p.name} />
                                </div>
                                <p className="truncate px-1.5 py-1 text-[10px] text-neutral-700">
                                  {p.brand}
                                </p>
                              </div>
                            ))}
                          </div>

                          <div className="p-3">
                            <p className="text-[11px] leading-relaxed text-neutral-600">
                              {rec.note}
                            </p>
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
                              className="mt-2.5 w-full bg-neutral-900 py-2 text-[11px] font-medium uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#FF3F6C]"
                            >
                              Load in Outfit Builder
                            </button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                })}

                {isTyping && (
                  <p className="text-[11px] text-neutral-400">Finding a pairing...</p>
                )}
                <div ref={endRef} />
              </div>

              <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-neutral-100 px-5 py-2.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isTyping}
                    onClick={() => sendPrompt(prompt)}
                    className="shrink-0 border border-neutral-200 bg-white px-2.5 py-1 text-[10px] font-medium text-neutral-700 transition-colors hover:border-neutral-900 disabled:opacity-40"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 border-t border-neutral-200 p-3.5"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Occasion and budget..."
                  className="min-w-0 flex-1 border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 outline-none focus:border-neutral-900"
                />
                <button
                  type="submit"
                  disabled={isTyping}
                  aria-label="Send message"
                  className="flex h-8 w-8 shrink-0 items-center justify-center bg-neutral-900 text-white transition-colors hover:bg-[#FF3F6C] disabled:opacity-40"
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
