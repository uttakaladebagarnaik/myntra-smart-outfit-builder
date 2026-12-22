import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bot,
  Layers,
  MessageCircle,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { PRODUCT_MAP } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { Product, StylistMessage } from '../types';
import { formatINR } from '../utils/format';
import { generateStylistReply } from '../utils/stylistEngine';
import { ProductImage } from './ProductImage';
import { LUXE_SPRING } from './motion/MotionPrimitives';

const QUICK_PROMPTS = [
  'Party outfit under ₹3000',
  'Office wear look',
  'Festive ethnic under ₹4500',
  'Casual college outfit',
];

const INITIAL_MESSAGE: StylistMessage = {
  id: 'bot-welcome',
  sender: 'bot',
  text: "Hey! I'm your **StyleMatch AI Stylist**. Ask me for an occasion + budget (e.g., *party outfit under ₹3000* or *office wear*) and I'll assemble a complete 3-piece look!",
  timestamp: 'Just now',
};

function TypingDots() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      className="inline-flex items-center gap-1 rounded-2xl rounded-bl-md border border-[#EAEAEC] bg-white px-3.5 py-2.5 shadow-sm"
    >
      <span className="mr-1 text-[10px] font-semibold text-[#7E818C]">Styling</span>
      {[0, 1, 2].map((dot) => (
        <motion.span
          key={dot}
          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
          transition={{
            duration: 0.75,
            repeat: Infinity,
            delay: dot * 0.14,
            ease: 'easeInOut',
          }}
          className="h-1.5 w-1.5 rounded-full bg-[#FF3F6C]"
        />
      ))}
    </motion.div>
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
      const botReply = generateStylistReply(trimmed);
      setMessages((prev) => [...prev, botReply]);
      setIsTyping(false);
    }, 650);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendPrompt(input);
  };

  const renderFormattedText = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-bold text-[#282C3F]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return (
          <em key={idx} className="italic">
            {part.slice(1, -1)}
          </em>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {/* Spring Animated Chat Window */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="stylist-drawer"
            initial={{ opacity: 0, y: 26, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.94 }}
            transition={LUXE_SPRING}
            style={{ transformOrigin: 'bottom right' }}
            className="mb-3 flex h-[520px] max-h-[75vh] w-[355px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-white/70 bg-white/85 shadow-[0_28px_70px_rgba(40,44,63,0.22)] backdrop-blur-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-gradient-to-r from-[#FF3F6C] via-[#FF547C] to-[#FF7B6B] px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/20 backdrop-blur">
                  <Bot className="h-5 w-5" />
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#FF3F6C]" />
                </div>
                <div className="leading-tight">
                  <p className="flex items-center gap-1 text-sm font-extrabold">
                    StyleMatch AI Stylist
                    <Sparkles className="h-3.5 w-3.5 fill-amber-200 text-amber-200" />
                  </p>
                  <p className="text-[11px] text-white/85">Online · Smart Outfit Curations</p>
                </div>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.85 }}
                onClick={() => setOpen(false)}
                aria-label="Close AI Stylist chat"
                className="rounded-full p-1.5 text-white/80 transition hover:bg-white/20 hover:text-white"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-gradient-to-b from-[#FAFAFB]/80 to-[#FFF4F6]/40 p-3.5">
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
                    initial={{ opacity: 0, y: 12, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={LUXE_SPRING}
                    className={isUser ? 'flex justify-end' : 'flex flex-col items-start'}
                  >
                    <div
                      className={
                        isUser
                          ? 'max-w-[82%] rounded-2xl rounded-br-md bg-[#282C3F] px-3.5 py-2 text-xs leading-relaxed text-white shadow-sm'
                          : 'max-w-[92%] rounded-2xl rounded-bl-md border border-[#EAEAEC] bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#535766] shadow-sm'
                      }
                    >
                      {isUser ? msg.text : renderFormattedText(msg.text)}
                    </div>

                    {/* Recommendation Card */}
                    {rec && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ ...LUXE_SPRING, delay: 0.08 }}
                        className="mt-2 w-full overflow-hidden rounded-2xl border border-[#FFD1DC] bg-white shadow-sm"
                      >
                        <div className="flex items-center justify-between border-b border-[#FFF0F3] bg-[#FFF4F6] px-3 py-2">
                          <div>
                            <p className="text-xs font-extrabold text-[#282C3F]">{rec.title}</p>
                            <p className="text-[10px] font-semibold text-[#FF3F6C]">
                              {rec.occasion} · 10% Bundle Applied
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-extrabold text-[#282C3F]">
                              {formatINR(rec.discountedPrice)}
                            </p>
                            <p className="text-[10px] text-[#94969F] line-through">
                              {formatINR(rec.totalPrice)}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5 p-2.5">
                          {recItems.map((p) => (
                            <div key={p.id} className="overflow-hidden rounded-xl bg-[#F5F5F6]">
                              <div className="aspect-[4/5] w-full overflow-hidden">
                                <ProductImage src={p.image} alt={p.name} />
                              </div>
                              <p className="truncate px-1.5 py-1 text-[9px] font-bold text-[#282C3F]">
                                {p.brand}
                              </p>
                            </div>
                          ))}
                        </div>

                        <div className="px-3 pb-3">
                          <p className="text-[10px] leading-relaxed text-[#535766]">{rec.note}</p>
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => {
                              loadOutfitIds({
                                top: rec.topId,
                                bottom: rec.bottomId,
                                footwearOrAccessory: rec.footwearOrAccessoryId,
                              });
                              setOpen(false);
                            }}
                            className="btn-shimmer mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FF3F6C] py-2 text-xs font-bold text-white transition hover:bg-[#E62E59]"
                          >
                            <Layers className="h-3.5 w-3.5" />
                            Load in Builder
                          </motion.button>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}

              <AnimatePresence>{isTyping && <TypingDots key="typing-dots" />}</AnimatePresence>
              <div ref={endRef} />
            </div>

            {/* Quick Prompts */}
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-[#F0F0F2] bg-white px-3 py-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isTyping}
                  onClick={() => sendPrompt(prompt)}
                  className="shrink-0 rounded-full border border-[#FFD1DC] bg-[#FFF4F6] px-2.5 py-1 text-[10px] font-bold text-[#FF3F6C] transition hover:bg-[#FF3F6C] hover:text-white disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[#EAEAEC] bg-white p-2.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask e.g. 'party outfit under ₹3000'..."
                className="min-w-0 flex-1 rounded-xl border border-[#EAEAEC] bg-[#F5F5F6] px-3 py-2 text-xs font-medium text-[#282C3F] outline-none focus:border-[#FF3F6C] focus:bg-white"
              />
              <motion.button
                type="submit"
                whileTap={{ scale: 0.9 }}
                disabled={isTyping}
                aria-label="Send message"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FF3F6C] text-white transition hover:bg-[#E62E59] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
              </motion.button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Glowing AI Orb with Animated Rotating Conic Border Ring */}
      <div className="relative flex items-center justify-center p-[3px]">
        {/* Animated rotating conic-gradient halo ring */}
        <div
          aria-hidden="true"
          className="animate-orb-ring pointer-events-none absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#FF3F6C,#FBBF24,#FFFFFF,#FF6B8B,#818CF8,#FF3F6C)] opacity-95"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1.5 rounded-full bg-[#FF3F6C]/25 blur-xl"
        />
        <motion.button
          type="button"
          data-cursor="AI"
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.93 }}
          onClick={() => setOpen((prev) => !prev)}
          aria-label={open ? 'Close AI Stylist' : 'Open AI Stylist'}
          className="animate-breathe-glow relative flex h-14 items-center gap-2 rounded-full bg-gradient-to-r from-[#FF3F6C] via-[#FF547C] to-[#FF7B6B] px-5 text-sm font-extrabold text-white transition"
        >
          <AnimatePresence mode="wait">
            {open ? (
              <motion.span
                key="close-icon"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <X className="h-5 w-5" />
              </motion.span>
            ) : (
              <motion.span
                key="open-icon"
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.7, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="flex items-center gap-2"
              >
                <MessageCircle className="h-5 w-5" />
                <span className="hidden sm:inline">AI Stylist</span>
              </motion.span>
            )}
          </AnimatePresence>
          {!open && (
            <motion.span
              animate={{ rotate: [0, 18, -12, 0], scale: [1, 1.2, 1] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-300 text-[#282C3F] shadow-md"
            >
              <Sparkles className="h-2.5 w-2.5" />
            </motion.span>
          )}
        </motion.button>
      </div>
    </div>
  );
}
