import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Seed data function
  async function seed() {
    const admin = await storage.getUserByUsername("admin");
    if (!admin) {
      const user = await storage.createUser({
        username: "admin",
        fullName: "Dr. Jane Doe",
        role: "admin",
        avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jane"
      });

      // Seed documents
      await storage.createDocument({
        title: "Standard Operating Procedure: Safety Protocols",
        type: "SOP",
        status: "approved",
        version: "1.0",
        ownerId: user.id,
        ownerName: user.fullName,
        keywords: ["safety", "protocols", "v1"],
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

  // Notifications
  app.get(api.notifications.list.path, async (req, res) => {
    const user = await storage.getUserByUsername("admin");
    if (!user) return res.json([]);
    const notifs = await storage.getNotifications(user.id);
    res.json(notifs);
  });

  app.post(api.notifications.markRead.path, async (req, res) => {
    await storage.markNotificationRead(Number(req.params.id));
    res.json({ success: true });
  });

  // Chat
  app.get(api.chat.messages.path, async (req, res) => {
    const user = await storage.getUserByUsername("admin");
    if (!user) return res.json([]);
    const messages = await storage.getChatMessages(user.id);
    res.json(messages);
  });

  app.post(api.chat.send.path, async (req, res) => {
    try {
      const user = await storage.getUserByUsername("admin");
      if (!user) return res.status(401).json({ message: "Unauthorized" });
      
      const { content } = api.chat.send.input.parse(req.body);
      const userMsg = await storage.createChatMessage({
        userId: user.id,
        content,
        isFromAi: false
      });

      // Mock AI Response
      setTimeout(async () => {
        await storage.createChatMessage({
          userId: user.id,
          content: `Hello! I'm Qema, your DMS assistant. You said: "${content}". How can I help you today?`,
          isFromAi: true
        });
        
        // Also create a notification for the AI response
        await storage.createNotification({
          userId: user.id,
          title: "Qema Message",
          message: "Qema responded to your query.",
          isRead: false
        });
      }, 1000);

      res.status(201).json(userMsg);
    } catch (e) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  // API Routes
  app.get(api.users.me.path, async (req, res) => {
    // Mock user session - normally this would use a session ID
    // For this frontend-focused demo, we return the seeded admin
    const user = await storage.getUserByUsername("admin");
    res.json(user);
  });

  app.get(api.documents.list.path, async (req, res) => {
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
    
    // Simulate latency
    setTimeout(() => {
        res.json({
            items: result.items,
            total: result.total,
            page,
            limit
        });
    }, 400); 
  });

  app.get(api.documents.get.path, async (req, res) => {
    const doc = await storage.getDocument(Number(req.params.id));
    if (!doc) return res.status(404).json({ message: "Not found" });
    
    setTimeout(() => {
        res.json(doc);
    }, 300);
  });

  app.post(api.documents.create.path, async (req, res) => {
    try {
      const input = api.documents.create.input.parse(req.body);
      const doc = await storage.createDocument(input);
      res.status(201).json(doc);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.put(api.documents.update.path, async (req, res) => {
    try {
      const input = api.documents.update.input.parse(req.body);
      const doc = await storage.updateDocument(Number(req.params.id), input);
      res.json(doc);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.get(api.documents.audit.path, async (req, res) => {
    const logs = await storage.getAuditLogs(Number(req.params.id));
    res.json(logs);
  });

  return httpServer;
}
