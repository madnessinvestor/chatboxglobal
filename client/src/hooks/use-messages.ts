import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type Message } from "@shared/routes";
import { useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";

export function useMessages() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const wsRef = useRef<WebSocket | null>(null);

  // Fetch initial messages
  const { data: messages, isLoading, error } = useQuery({
    queryKey: [api.messages.list.path],
    queryFn: async () => {
      const res = await fetch(api.messages.list.path);
      if (!res.ok) throw new Error("Failed to fetch messages");
      return api.messages.list.responses[200].parse(await res.json());
    },
  });

  // Create message mutation
  const createMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await fetch(api.messages.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      
      if (!res.ok) {
        if (res.status === 401) throw new Error("Unauthorized");
        throw new Error("Failed to send message");
      }
      return api.messages.create.responses[201].parse(await res.json());
    },
    onError: (error: Error) => {
      toast({
        title: "Transmission Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // WebSocket connection
  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const connect = () => {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("[WS] Connected to global grid");
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'new_message') {
            const newMessage = data.data;
            queryClient.setQueryData(
              [api.messages.list.path], 
              (old: Message[] | undefined) => old ? [...old, newMessage] : [newMessage]
            );
          }
        } catch (e) {
          console.error("[WS] Failed to parse message", e);
        }
      };

      ws.onclose = () => {
        console.log("[WS] Disconnected, reconnecting...");
        setTimeout(connect, 3000);
      };
    };

    connect();

    return () => {
      wsRef.current?.close();
    };
  }, [queryClient]);

  return {
    messages,
    isLoading,
    error,
    sendMessage: createMessageMutation.mutate,
    isSending: createMessageMutation.isPending,
  };
}
