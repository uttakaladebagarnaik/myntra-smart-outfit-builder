import { useEffect, useRef, useState, type FormEvent } from 'react';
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

export function StylistChat() {
  const { loadOutfitIds } = useStore();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<StylistMessage[]>([INITIAL_MESSAGE]);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const sendPrompt = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: StylistMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    };
    const botReply = generateStylistReply(trimmed);

    setMessages((prev) => [...prev, userMsg, botReply]);
    setInput('');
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
      {/* Expandable Chat Drawer */}
      {open && (
        <div className="animate-fade-slide-up mb-3 flex h-[520px] max-h-[75vh] w-[350px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-[#FFD1DC] bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-[#FF3F6C] to-[#FF6B8B] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 backdrop-blur">
                <Bot className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <p className="flex items-center gap-1 text-sm font-extrabold">
                  StyleMatch AI Stylist
                  <Sparkles className="h-3.5 w-3.5 fill-amber-200 text-amber-200" />
                </p>
                <p className="text-[11px] text-white/85">Online · Smart Outfit Curations</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI Stylist chat"
              className="rounded-full p-1.5 text-white/80 transition hover:bg-white/20 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAFAFB] p-3.5">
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
                <div
                  key={msg.id}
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
                    <div className="mt-2 w-full overflow-hidden rounded-2xl border border-[#FFD1DC] bg-white shadow-sm">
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
                          className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FF3F6C] py-2 text-xs font-bold text-white transition hover:bg-[#E62E59]"
                        >
                          <Layers className="h-3.5 w-3.5" />
                          Load in Builder
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            <div ref={endRef} />
          </div>

          {/* Quick Prompts */}
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-[#F0F0F2] bg-white px-3 py-2">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendPrompt(prompt)}
                className="shrink-0 rounded-full border border-[#FFD1DC] bg-[#FFF4F6] px-2.5 py-1 text-[10px] font-bold text-[#FF3F6C] transition hover:bg-[#FF3F6C] hover:text-white"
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
            <button
              type="submit"
              aria-label="Send message"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FF3F6C] text-white transition hover:bg-[#E62E59]"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close AI Stylist' : 'Open AI Stylist'}
        className="group relative flex h-14 items-center gap-2 rounded-full bg-gradient-to-r from-[#FF3F6C] to-[#FF6B8B] px-4 text-sm font-extrabold text-white shadow-[0_10px_30px_rgba(255,63,108,0.4)] transition hover:scale-105 active:scale-95"
      >
        {open ? (
          <X className="h-5 w-5" />
        ) : (
          <>
            <MessageCircle className="h-5 w-5" />
            <span className="hidden sm:inline">AI Stylist</span>
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-300 text-[#282C3F] shadow">
              <Sparkles className="h-2.5 w-2.5" />
            </span>
          </>
        )}
      </button>
    </div>
  );
}
