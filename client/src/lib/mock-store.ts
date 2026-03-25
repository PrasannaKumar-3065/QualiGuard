import seedDocuments from "@/data/documents.json";
import seedAuditLogs from "@/data/audit-logs.json";
import seedNotifications from "@/data/notifications.json";

export interface MockDocument {
  id: number;
  title: string;
  type: string;
  status: "draft" | "review" | "approved" | "obsolete";
  version: string;
  ownerId: number;
  ownerName: string;
  changeReason?: string | null;
  keywords?: string[] | null;
  fileUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface MockAuditLog {
  id: number;
  documentId: number;
  userId: number;
  userName: string;
  action: string;
  details?: string | null;
  timestamp: string;
}

export interface MockNotification {
  id: number;
  userId: number;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface MockChatMessage {
  id: number;
  userId: number;
  content: string;
  isFromAi: boolean;
  createdAt: string;
}

const STORAGE_KEYS = {
  documents: "qms_documents",
  auditLogs: "qms_audit_logs",
  notifications: "qms_notifications",
  chatMessages: "qms_chat_messages",
};

function load<T>(key: string, seed: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T[];
  } catch {}
  save(key, seed);
  return [...seed];
}

function save<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

let _documents: MockDocument[] = [];
let _auditLogs: MockAuditLog[] = [];
let _notifications: MockNotification[] = [];
let _chatMessages: MockChatMessage[] = [];
let _loaded = false;

function ensureLoaded() {
  if (_loaded) return;
  _loaded = true;
  _documents = load<MockDocument>(STORAGE_KEYS.documents, seedDocuments as MockDocument[]);
  _auditLogs = load<MockAuditLog>(STORAGE_KEYS.auditLogs, seedAuditLogs as MockAuditLog[]);
  _notifications = load<MockNotification>(STORAGE_KEYS.notifications, seedNotifications as MockNotification[]);
  _chatMessages = load<MockChatMessage>(STORAGE_KEYS.chatMessages, []);
}

const docIdCache = { val: 0 };
const logIdCache = { val: 0 };
const notifIdCache = { val: 0 };
const msgIdCache = { val: 0 };

function nextId(items: { id: number }[], cache: { val: number }): number {
  if (!cache.val) cache.val = Math.max(0, ...items.map(i => i.id)) + 1;
  return cache.val++;
}

export const mockStore = {
  documents: {
    list(params?: { search?: string; status?: string; type?: string; owner?: string }): { items: MockDocument[]; total: number; page: number; limit: number } {
      ensureLoaded();
      let items = [..._documents];
      if (params?.search) {
        const q = params.search.toLowerCase();
        items = items.filter(d => d.title.toLowerCase().includes(q) || d.keywords?.some(k => k.toLowerCase().includes(q)));
      }
      if (params?.status && params.status !== "all") items = items.filter(d => d.status === params.status);
      if (params?.type && params.type !== "all") items = items.filter(d => d.type === params.type);
      if (params?.owner) items = items.filter(d => d.ownerName.toLowerCase().includes(params.owner!.toLowerCase()));
      return { items, total: items.length, page: 1, limit: items.length };
    },
    get(id: number): MockDocument | undefined {
      ensureLoaded();
      return _documents.find(d => d.id === id);
    },
    create(data: Omit<MockDocument, "id" | "createdAt" | "updatedAt">): MockDocument {
      ensureLoaded();
      const doc: MockDocument = { ...data, id: nextId(_documents, docIdCache), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      _documents = [doc, ..._documents];
      save(STORAGE_KEYS.documents, _documents);
      mockStore.auditLogs.add({ documentId: doc.id, userId: 1, userName: "Dr. Jane Doe", action: "create", details: `Document created as draft v${doc.version}` });
      return doc;
    },
    update(id: number, updates: Partial<MockDocument>): MockDocument | undefined {
      ensureLoaded();
      const idx = _documents.findIndex(d => d.id === id);
      if (idx === -1) return undefined;
      _documents[idx] = { ..._documents[idx], ...updates, updatedAt: new Date().toISOString() };
      save(STORAGE_KEYS.documents, _documents);
      return _documents[idx];
    },
    reset(): void {
      localStorage.removeItem(STORAGE_KEYS.documents);
      localStorage.removeItem(STORAGE_KEYS.auditLogs);
      localStorage.removeItem(STORAGE_KEYS.notifications);
      localStorage.removeItem(STORAGE_KEYS.chatMessages);
      _loaded = false;
      docIdCache.val = 0;
      logIdCache.val = 0;
      notifIdCache.val = 0;
      msgIdCache.val = 0;
    },
  },
  auditLogs: {
    forDocument(docId: number): MockAuditLog[] {
      ensureLoaded();
      return _auditLogs.filter(l => l.documentId === docId).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    },
    add(data: Omit<MockAuditLog, "id" | "timestamp">): MockAuditLog {
      ensureLoaded();
      const log: MockAuditLog = { ...data, id: nextId(_auditLogs, logIdCache), timestamp: new Date().toISOString() };
      _auditLogs = [log, ..._auditLogs];
      save(STORAGE_KEYS.auditLogs, _auditLogs);
      return log;
    },
  },
  notifications: {
    list(): MockNotification[] {
      ensureLoaded();
      return [..._notifications].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    add(data: Omit<MockNotification, "id" | "createdAt">): MockNotification {
      ensureLoaded();
      const n: MockNotification = { ...data, id: nextId(_notifications, notifIdCache), createdAt: new Date().toISOString() };
      _notifications = [n, ..._notifications];
      save(STORAGE_KEYS.notifications, _notifications);
      return n;
    },
    markRead(id: number): void {
      ensureLoaded();
      _notifications = _notifications.map(n => n.id === id ? { ...n, isRead: true } : n);
      save(STORAGE_KEYS.notifications, _notifications);
    },
    markAllRead(): void {
      ensureLoaded();
      _notifications = _notifications.map(n => ({ ...n, isRead: true }));
      save(STORAGE_KEYS.notifications, _notifications);
    },
  },
  chat: {
    messages(): MockChatMessage[] {
      ensureLoaded();
      return [..._chatMessages].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    },
    send(content: string): MockChatMessage {
      ensureLoaded();
      const msg: MockChatMessage = { id: nextId(_chatMessages, msgIdCache), userId: 1, content, isFromAi: false, createdAt: new Date().toISOString() };
      _chatMessages = [..._chatMessages, msg];
      save(STORAGE_KEYS.chatMessages, _chatMessages);
      return msg;
    },
    receiveAi(content: string): MockChatMessage {
      ensureLoaded();
      const msg: MockChatMessage = { id: nextId(_chatMessages, msgIdCache), userId: 0, content, isFromAi: true, createdAt: new Date().toISOString() };
      _chatMessages = [..._chatMessages, msg];
      save(STORAGE_KEYS.chatMessages, _chatMessages);
      return msg;
    },
    clear(): void {
      ensureLoaded();
      _chatMessages = [];
      save(STORAGE_KEYS.chatMessages, _chatMessages);
    },
  },
};

const AI_RESPONSES: Record<string, string> = {
  default: "I'm Qema, your QMS assistant. I can help you with document workflows, compliance questions, and system navigation. What would you like to know?",
  help: "I can assist with:\n• Document review and approval workflows\n• Compliance requirements (GMP, ISO 9001, FDA)\n• CAPA and deviation management\n• Training and qualification records\n• Audit preparation tips\n\nJust ask your question!",
  approve: "To approve a document, navigate to the document detail page and click 'Approve'. You'll need to provide your electronic signature (password) to confirm. Only users with Admin role can approve documents.",
  review: "Documents must go through a review cycle before approval. Submit a draft document using 'Submit for Review'. A reviewer will then evaluate and either approve or reject it back to draft.",
  sop: "SOPs (Standard Operating Procedures) define how to perform specific tasks consistently. In this QMS, SOPs follow a Draft → Review → Approved → Obsolete lifecycle to ensure traceability.",
  audit: "The audit trail captures every action taken on a document — creation, status changes, approvals, and rejections. This ensures full traceability for regulatory inspections. You can view it on any document detail page.",
  capa: "CAPA (Corrective and Preventive Action) is typically triggered by deviations, OOS results, or audit findings. Use SOP-005 (Deviation and OOS Investigation) as your starting point.",
  upload: "To upload a new document: go to 'Upload Document' in the sidebar, fill in the title, type, and reason for change, attach your PDF file, then click 'Create Draft'. The document will be saved as a draft.",
  status: "Document statuses:\n• Draft: Being authored\n• In Review: Submitted for approval\n• Approved: Effective and controlled\n• Obsolete: Superseded or retired",
  version: "Version numbers reflect the revision history. Minor changes increment the decimal (e.g., 1.0 → 1.1), while major revisions increment the whole number (1.x → 2.0). Each version is independently tracked.",
};

export function getAiResponse(userMessage: string): string {
  const msg = userMessage.toLowerCase();
  if (msg.includes("help") || msg.includes("what can")) return AI_RESPONSES.help;
  if (msg.includes("approv")) return AI_RESPONSES.approve;
  if (msg.includes("review")) return AI_RESPONSES.review;
  if (msg.includes("sop") || msg.includes("standard operating")) return AI_RESPONSES.sop;
  if (msg.includes("audit") || msg.includes("trail") || msg.includes("history")) return AI_RESPONSES.audit;
  if (msg.includes("capa") || msg.includes("corrective") || msg.includes("deviation")) return AI_RESPONSES.capa;
  if (msg.includes("upload") || msg.includes("create") || msg.includes("new document")) return AI_RESPONSES.upload;
  if (msg.includes("status")) return AI_RESPONSES.status;
  if (msg.includes("version")) return AI_RESPONSES.version;
  return AI_RESPONSES.default;
}
