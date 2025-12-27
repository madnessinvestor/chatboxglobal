import { useAuth } from "@/hooks/use-auth";
import { Loader2, Wallet, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function WalletButton() {
  const { user, login, logout, isLoggingIn, isLoadingUser } = useAuth();

  if (isLoadingUser) {
    return (
      <Button variant="outline" size="sm" className="w-[140px] opacity-50 cursor-wait">
        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
        Initializing...
      </Button>
    );
  }

  if (!user) {
    return (
      <Button 
        onClick={() => login()} 
        disabled={isLoggingIn}
        className="bg-primary hover:bg-primary/90 text-primary-foreground font-mono shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] transition-all duration-300 border border-primary/20"
      >
        {isLoggingIn ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Connecting...
          </>
        ) : (
          <>
            <Wallet className="h-4 w-4 mr-2" />
            Connect Wallet
          </>
        )}
      </Button>
    );
  }

  const shortenedAddress = `${user.address.slice(0, 6)}...${user.address.slice(-4)}`;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="font-mono bg-background/50 backdrop-blur-sm border-primary/30 hover:border-primary/60 hover:bg-primary/5 transition-all">
          <div className="h-2 w-2 rounded-full bg-green-500 mr-2 shadow-[0_0_8px_rgba(34,197,94,0.8)] animate-pulse" />
          {shortenedAddress}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 bg-card border-border/50 backdrop-blur-xl">
        <DropdownMenuItem 
          onClick={() => logout()}
          className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer font-mono text-sm"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Disconnect
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
