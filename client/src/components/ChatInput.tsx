import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChatInputProps {
  onSend: (message: string) => void;
  isSending: boolean;
}

export function ChatInput({ onSend, isSending }: ChatInputProps) {
  const [message, setMessage] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { user } = useAuth();

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!message.trim() || !user || isSending) return;
    
    onSend(message);
    setMessage("");
    
    // Reset height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [message]);

  if (!user) {
    return (
      <div className="p-4 border-t border-border/40 bg-background/50 backdrop-blur-md">
        <div className="max-w-4xl mx-auto text-center py-6 text-muted-foreground font-mono text-sm border border-dashed border-border rounded-lg bg-card/30">
          <span className="text-primary mr-2">➜</span>
          Connect your wallet to join the frequency
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 border-t border-border/40 bg-background/80 backdrop-blur-xl sticky bottom-0 z-20">
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto relative flex gap-3 items-end">
        <div className="relative flex-1 group">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Broadcast message..."
            disabled={isSending}
            rows={1}
            className="w-full bg-secondary/50 text-foreground placeholder:text-muted-foreground/50 rounded-xl px-4 py-3 pr-12 resize-none focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all font-mono text-sm min-h-[48px] max-h-[150px] border border-transparent focus:border-primary/20"
          />
          <div className="absolute bottom-0 left-0 h-[1px] w-0 bg-primary group-focus-within:w-full transition-all duration-500" />
        </div>
        
        <Button 
          type="submit" 
          disabled={!message.trim() || isSending}
          size="icon"
          className="h-12 w-12 rounded-xl shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-300 shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] disabled:opacity-50 disabled:shadow-none"
        >
          {isSending ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Send className="h-5 w-5 ml-0.5" />
          )}
        </Button>
      </form>
    </div>
  );
}
