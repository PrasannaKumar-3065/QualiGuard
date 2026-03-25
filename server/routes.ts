import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  async function seed() {
    const admin = await storage.getUserByUsername("admin");
    if (!admin) {
      const user = await storage.createUser({
        username: "admin",
        fullName: "Dr. Jane Doe",
        role: "admin",
        avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jane"
      });

      await storage.createDocument({
        title: "Standard Operating Procedure: Safety Protocols",
        type: "SOP",
        status: "approved",
        version: "1.0",
        ownerId: user.id,
        ownerName: user.fullName,
        keywords: ["safety", "protocols"],
        fileUrl: "https://pdfobject.com/pdf/sample.pdf",
      });

      await storage.createDocument({
        title: "Quality Policy 2024",
        type: "Policy",
        status: "review",
        version: "2.1",
        ownerId: user.id,
        ownerName: user.fullName,
        keywords: ["quality", "policy"],
        fileUrl: "https://pdfobject.com/pdf/sample.pdf",
      });

      await storage.createDocument({
        title: "Incident Report Form",
        type: "Form",
        status: "draft",
        version: "0.1",
        ownerId: user.id,
        ownerName: user.fullName,
        keywords: ["form", "incident"],
        fileUrl: "https://pdfobject.com/pdf/sample.pdf",
      });
    }
  }

  seed();

  app.get("/api/notifications", async (req, res) => {
    const user = await storage.getUserByUsername("admin");
    if (!user) return res.json([]);
    const notifs = await storage.getNotifications(user.id);
    res.json(notifs);
  });

  app.post("/api/notifications/:id/read", async (req, res) => {
    await storage.markNotificationRead(Number(req.params.id));
    res.json({ success: true });
  });

  app.get("/api/chat/messages", async (req, res) => {
    const user = await storage.getUserByUsername("admin");
    if (!user) return res.json([]);
    const messages = await storage.getChatMessages(user.id);
    res.json(messages);
  });

  app.post("/api/chat/messages", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("admin");
      if (!user) return res.status(401).json({ message: "Unauthorized" });
      const schema = z.object({ content: z.string() });
      const { content } = schema.parse(req.body);
      const userMsg = await storage.createChatMessage({ userId: user.id, content, isFromAi: false });

      setTimeout(async () => {
        await storage.createChatMessage({
          userId: user.id,
          content: `Hello! I'm Qema. You said: "${content}". How can I help?`,
          isFromAi: true
        });
        await storage.createNotification({
          userId: user.id,
          title: "Qema Message",
          message: "Qema responded to your query.",
          isRead: false
        });
      }, 1000);

      res.status(201).json(userMsg);
    } catch {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.get("/api/user/me", async (req, res) => {
    const user = await storage.getUserByUsername("admin");
    res.json(user);
  });

  app.get("/api/documents", async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const result = await storage.getDocuments({
      search: req.query.search as string,
      status: req.query.status as string,
      type: req.query.type as string,
      owner: req.query.owner as string,
      page,
      limit
    });
    res.json({ items: result.items, total: result.total, page, limit });
  });

  app.get("/api/documents/:id", async (req, res) => {
    const doc = await storage.getDocument(Number(req.params.id));
    if (!doc) return res.status(404).json({ message: "Not found" });
    res.json(doc);
  });

  app.post("/api/documents", async (req, res) => {
    try {
      const doc = await storage.createDocument(req.body);
      res.status(201).json(doc);
    } catch {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.put("/api/documents/:id", async (req, res) => {
    try {
      const doc = await storage.updateDocument(Number(req.params.id), req.body);
      res.json(doc);
    } catch {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.get("/api/documents/:id/audit", async (req, res) => {
    const logs = await storage.getAuditLogs(Number(req.params.id));
    res.json(logs);
  });

  return httpServer;
}
