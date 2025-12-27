import { useEffect, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import type { Message, User } from "@shared/schema";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, AlertCircle } from "lucide-react";
import { clsx } from "clsx";

interface MessageListProps {
  messages: (Message & { user: User })[] | undefined;
  isLoading: boolean;
  error: Error | null;
}

function generateColorFromAddress(address: string) {
  const colors = [
    'text-emerald-400', 'text-cyan-400', 'text-blue-400', 'text-indigo-400', 
    'text-violet-400', 'text-fuchsia-400', 'text-rose-400', 'text-orange-400'
  ];
  let hash = 0;
  for (let i = 0; i < address.length; i++) {
    hash = address.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

export function MessageList({ messages, isLoading, error }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const { user: currentUser } = useAuth();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="font-mono text-xs tracking-widest uppercase">Initializing Secure Channel...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-destructive gap-4">
        <AlertCircle className="h-8 w-8" />
        <p className="font-mono">Connection Error: {error.message}</p>
      </div>
    );
  }

  if (!messages?.length) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
        <div className="h-16 w-16 rounded-full bg-secondary/50 flex items-center justify-center mb-4 border border-border">
          <span className="text-2xl">📡</span>
        </div>
        <p className="font-mono text-sm">Frequency is silent.</p>
        <p className="text-xs mt-1 opacity-50">Be the first to broadcast.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
      <div className="max-w-4xl mx-auto flex flex-col gap-4">
        <AnimatePresence initial={false}>
          {messages.map((msg, index) => {
            const isMe = currentUser?.address === msg.user.address;
            const showHeader = index === 0 || messages[index - 1].user.address !== msg.user.address;
            
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={clsx(
                  "flex flex-col max-w-[85%] md:max-w-[70%]",
                  isMe ? "self-end items-end" : "self-start items-start"
                )}
              >
                {showHeader && (
                  <div className="flex items-baseline gap-2 mb-1 px-1">
                    <span className={clsx("font-mono text-xs font-bold", generateColorFromAddress(msg.user.address))}>
                      {msg.user.address.slice(0, 6)}...{msg.user.address.slice(-4)}
                    </span>
                    <span className="text-[10px] text-muted-foreground font-mono">
                      {format(new Date(msg.createdAt), "HH:mm")}
                    </span>
                  </div>
                )}
                
                <div 
                  className={clsx(
                    "px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm break-words relative group",
                    isMe 
                      ? "bg-primary text-primary-foreground rounded-tr-sm" 
                      : "bg-secondary text-secondary-foreground rounded-tl-sm border border-border/50"
                  )}
                >
                  {msg.content}
                  {/* Neon glow for self messages */}
                  {isMe && <div className="absolute inset-0 rounded-2xl rounded-tr-sm shadow-[0_0_15px_rgba(16,185,129,0.15)] pointer-events-none" />}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={bottomRef} className="h-px" />
      </div>
    </div>
  );
}
