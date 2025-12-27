import { z } from 'zod';
import { insertMessageSchema, insertUserSchema, users, messages } from './schema';

export const api = {
  auth: {
    getNonce: {
      method: 'GET' as const,
      path: '/api/auth/nonce/:address',
      responses: {
        200: z.object({ nonce: z.string() }),
      },
    },
    verify: {
      method: 'POST' as const,
      path: '/api/auth/verify',
      input: z.object({
        address: z.string(),
        signature: z.string(),
      }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout',
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me',
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: z.object({ message: z.string() }),
      },
    },
  },
  messages: {
    list: {
      method: 'GET' as const,
      path: '/api/messages',
      responses: {
        200: z.array(z.custom<typeof messages.$inferSelect & { user: typeof users.$inferSelect }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/messages',
      input: insertMessageSchema,
      responses: {
        201: z.custom<typeof messages.$inferSelect>(),
        401: z.object({ message: z.string() }),
      },
    },
  },
};
