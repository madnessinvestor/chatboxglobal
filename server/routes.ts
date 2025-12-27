import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { randomBytes } from "crypto";
import { verifyMessage } from "viem";

// Extend session type
declare module "express-session" {
  interface SessionData {
    userId: number;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Auth Routes
  app.get(api.auth.getNonce.path, async (req, res) => {
    const { address } = req.params;
    let user = await storage.getUserByAddress(address);
    const nonce = randomBytes(16).toString("hex");

    if (!user) {
      user = await storage.createUser({ address, nonce });
    } else {
      user = await storage.updateUserNonce(user.id, nonce);
    }

    res.json({ nonce: user.nonce });
  });

  app.post(api.auth.verify.path, async (req, res) => {
    try {
      const { address, signature } = api.auth.verify.input.parse(req.body);
      const user = await storage.getUserByAddress(address);

      if (!user) {
        return res.status(400).json({ message: "User not found" });
      }

      const messageToSign = `Sign this message to login to Global ChatBox. Nonce: ${user.nonce}`;
      
      const valid = await verifyMessage({
        address: address as `0x${string}`,
        message: messageToSign,
        signature: signature as `0x${string}`,
      });

      if (!valid) {
        return res.status(400).json({ message: "Invalid signature" });
      }

      // Refresh nonce to prevent replay
      await storage.updateUserNonce(user.id, randomBytes(16).toString("hex"));

      req.session.userId = user.id;
      res.json(user);
    } catch (error) {
      res.status(400).json({ message: "Verification failed" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy(() => {
      res.json({ message: "Logged out" });
    });
  });

  app.get(api.auth.me.path, async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    res.json(user);
  });

  // Message Routes
  app.get(api.messages.list.path, async (req, res) => {
    const messages = await storage.getMessages();
    res.json(messages);
  });

  app.post(api.messages.create.path, async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const { content } = api.messages.create.input.parse(req.body);
    const message = await storage.createMessage(req.session.userId, content);

    // Broadcast to WS
    broadcast({ type: 'new_message', data: message });

    res.status(201).json(message);
  });

  // WebSocket Setup
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws) => {
    ws.on('error', console.error);
  });

  function broadcast(data: any) {
    const message = JSON.stringify(data);
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }

  return httpServer;
}
