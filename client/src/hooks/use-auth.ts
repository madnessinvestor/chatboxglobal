import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type User, type AuthVerifyRequest } from "@shared/routes";
import { createPublicClient, custom } from 'viem';
import { mainnet } from 'viem/chains';
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

// Initialize viem client
const publicClient = typeof window !== 'undefined' && window.ethereum 
  ? createPublicClient({
      chain: mainnet,
      transport: custom(window.ethereum)
    })
  : null;

export function useAuth() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isConnecting, setIsConnecting] = useState(false);

  // Check current session
  const { data: user, isLoading: isLoadingUser } = useQuery({
    queryKey: [api.auth.me.path],
    queryFn: async () => {
      const res = await fetch(api.auth.me.path);
      if (res.status === 401) return null;
      if (!res.ok) throw new Error('Failed to fetch user');
      return api.auth.me.responses[200].parse(await res.json());
    },
    retry: false,
  });

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: async () => {
      if (!window.ethereum) {
        throw new Error("No crypto wallet found. Please install MetaMask.");
      }
      setIsConnecting(true);

      try {
        // 1. Connect Wallet
        const [address] = await window.ethereum.request({ method: 'eth_requestAccounts' });
        
        // 2. Get Nonce
        const nonceRes = await fetch(api.auth.getNonce.path.replace(':address', address));
        if (!nonceRes.ok) throw new Error("Failed to generate nonce");
        const { nonce } = await nonceRes.json();

        // 3. Sign Message
        const message = `Sign this message to login to Global ChatBox. Nonce: ${nonce}`;
        const signature = await window.ethereum.request({
          method: 'personal_sign',
          params: [message, address],
        });

        // 4. Verify Signature
        const verifyData: AuthVerifyRequest = { address, signature };
        const verifyRes = await fetch(api.auth.verify.path, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(verifyData),
        });

        if (!verifyRes.ok) throw new Error("Verification failed");
        return api.auth.verify.responses[200].parse(await verifyRes.json());
      } finally {
        setIsConnecting(false);
      }
    },
    onSuccess: (data) => {
      queryClient.setQueryData([api.auth.me.path], data);
      toast({
        title: "Connected",
        description: "Welcome to the global grid.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Connection Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      await fetch(api.auth.logout.path, { method: 'POST' });
    },
    onSuccess: () => {
      queryClient.setQueryData([api.auth.me.path], null);
      toast({
        title: "Disconnected",
        description: "Session terminated.",
      });
    },
  });

  return {
    user,
    isLoadingUser,
    login: loginMutation.mutate,
    isLoggingIn: isConnecting || loginMutation.isPending,
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
  };
}
