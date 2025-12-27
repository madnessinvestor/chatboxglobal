import { users, messages, type User, type Message, type InsertUser } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByAddress(address: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserNonce(id: number, nonce: string): Promise<User>;
  
  getMessages(): Promise<Message[]>;
  createMessage(userId: number, content: string): Promise<Message>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByAddress(address: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.address, address));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserNonce(id: number, nonce: string): Promise<User> {
    const [user] = await db.update(users)
      .set({ nonce })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getMessages(): Promise<Message[]> {
    return await db.query.messages.findMany({
      orderBy: desc(messages.createdAt),
      limit: 50,
      with: {
        user: true,
      }
    }).then(msgs => msgs.reverse());
  }

  async createMessage(userId: number, content: string): Promise<Message> {
    const [message] = await db.insert(messages)
      .values({ userId, content })
      .returning();
    
    // Fetch with user relation
    return await db.query.messages.findFirst({
      where: eq(messages.id, message.id),
      with: {
        user: true,
      }
    }) as Message;
  }
}

export const storage = new DatabaseStorage();
