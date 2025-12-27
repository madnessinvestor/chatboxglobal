import { useMessages } from "@/hooks/use-messages";
import { MessageList } from "@/components/MessageList";
import { ChatInput } from "@/components/ChatInput";
import { WalletButton } from "@/components/WalletButton";
import { Terminal } from "lucide-react";

export default function Home() {
  const { messages, isLoading, error, sendMessage, isSending } = useMessages();

  return (
    <div className="flex flex-col h-screen w-full bg-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-blue-500/5 rounded-full blur-[80px]" />
      </div>

      {/* Header */}
      <header className="flex-none border-b border-border/40 bg-background/50 backdrop-blur-md z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-secondary/80 rounded-lg flex items-center justify-center border border-border shadow-inner">
              <Terminal className="h-5 w-5 text-primary animate-pulse" />
            </div>
            <div>
              <h1 className="font-bold text-base md:text-lg tracking-tight flex items-center gap-2">
                Global ChatBox
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-primary/10 text-primary font-mono border border-primary/20">v1.0</span>
              </h1>
              <p className="text-xs text-muted-foreground font-mono hidden md:block">
                Secure • Off-chain • Decentralized ID
              </p>
            </div>
          </div>
          <WalletButton />
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col relative z-10 min-h-0">
        <MessageList 
          messages={messages} 
          isLoading={isLoading} 
          error={error as Error | null} 
        />
        <ChatInput onSend={sendMessage} isSending={isSending} />
      </main>
    </div>
  );
}
