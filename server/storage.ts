import { db } from "./db";
import {
  users, documents, auditLogs, notifications, chatMessages,
  type User, type Document, type AuditLog, type Notification, type ChatMessage,
  type InsertUser, type InsertDocument, type InsertAuditLog, type InsertNotification, type InsertChatMessage
} from "@shared/schema";
import { eq, like, and, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Documents
  getDocuments(params: { search?: string, status?: string, type?: string, owner?: string, page?: number, limit?: number }): Promise<{ items: Document[], total: number }>;
  getDocument(id: number): Promise<Document | undefined>;
  createDocument(doc: InsertDocument): Promise<Document>;
  updateDocument(id: number, updates: Partial<InsertDocument>): Promise<Document>;

  // Audit
  getAuditLogs(documentId: number): Promise<AuditLog[]>;
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;

  // Notifications
  getNotifications(userId: number): Promise<Notification[]>;
  createNotification(notif: InsertNotification): Promise<Notification>;
  markNotificationRead(id: number): Promise<void>;

  // Chat
  getChatMessages(userId: number): Promise<ChatMessage[]>;
  createChatMessage(msg: InsertChatMessage): Promise<ChatMessage>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  // Documents
  async getDocuments(params: { search?: string, status?: string, type?: string, owner?: string, page?: number, limit?: number }): Promise<{ items: Document[], total: number }> {
    const conditions = [];
    if (params.search) conditions.push(like(documents.title, `%${params.search}%`));
    if (params.status) conditions.push(eq(documents.status, params.status as "draft" | "review" | "approved" | "obsolete"));
    if (params.type) conditions.push(eq(documents.type, params.type));

    const page = params.page || 1;
    const limit = params.limit || 20;
    const offset = (page - 1) * limit;

    const baseQuery = db.select().from(documents);
    if (conditions.length > 0) {
      // @ts-ignore
      baseQuery.where(and(...conditions));
    }

    const items = await baseQuery
      .limit(limit)
      .offset(offset)
      .orderBy(desc(documents.updatedAt));

    const [countResult] = await db.select({ count: sql`count(*)` }).from(documents);
    const total = Number(countResult.count);

    return { items, total };
  }

  async getDocument(id: number): Promise<Document | undefined> {
    const [doc] = await db.select().from(documents).where(eq(documents.id, id));
    return doc;
  }

  async createDocument(doc: InsertDocument): Promise<Document> {
    const [newDoc] = await db.insert(documents).values(doc).returning();
    return newDoc;
  }

  async updateDocument(id: number, updates: Partial<InsertDocument>): Promise<Document> {
    const [updatedDoc] = await db.update(documents).set(updates).where(eq(documents.id, id)).returning();
    return updatedDoc;
  }

  // Audit
  async getAuditLogs(documentId: number): Promise<AuditLog[]> {
    return await db.select().from(auditLogs).where(eq(auditLogs.documentId, documentId)).orderBy(desc(auditLogs.timestamp));
  }

  async createAuditLog(log: InsertAuditLog): Promise<AuditLog> {
    const [newLog] = await db.insert(auditLogs).values(log).returning();
    return newLog;
  }

  // Notifications
  async getNotifications(userId: number): Promise<Notification[]> {
    return await db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt));
  }

  async createNotification(notif: InsertNotification): Promise<Notification> {
    const [newNotif] = await db.insert(notifications).values(notif).returning();
    return newNotif;
  }

  async markNotificationRead(id: number): Promise<void> {
    await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id));
  }

  // Chat
  async getChatMessages(userId: number): Promise<ChatMessage[]> {
    return await db.select().from(chatMessages).where(eq(chatMessages.userId, userId)).orderBy(chatMessages.createdAt);
  }

  async createChatMessage(msg: InsertChatMessage): Promise<ChatMessage> {
    const [newMsg] = await db.insert(chatMessages).values(msg).returning();
    return newMsg;
  }
}

export const storage = new DatabaseStorage();
