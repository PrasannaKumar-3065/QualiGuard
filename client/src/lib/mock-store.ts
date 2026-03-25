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
  return seed;
}

function save<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

const now = new Date();
const d = (daysAgo: number) => new Date(now.getTime() - daysAgo * 86400000).toISOString();

const SEED_DOCUMENTS: MockDocument[] = [
  { id: 1, title: "SOP-001: Raw Material Incoming Inspection", type: "SOP", status: "approved", version: "3.2", ownerId: 1, ownerName: "Dr. Jane Doe", changeReason: "Annual review and update for compliance with ISO 9001:2015", keywords: ["quality", "incoming", "inspection", "raw materials"], fileUrl: "/mock.pdf", createdAt: d(180), updatedAt: d(10) },
  { id: 2, title: "SOP-002: Batch Record Review Process", type: "SOP", status: "review", version: "2.0", ownerId: 1, ownerName: "Dr. Jane Doe", changeReason: "Revised process to reduce review cycle time", keywords: ["batch", "records", "review"], fileUrl: "/mock.pdf", createdAt: d(90), updatedAt: d(3) },
  { id: 3, title: "POL-001: Data Integrity Policy", type: "Policy", status: "approved", version: "1.5", ownerId: 2, ownerName: "Mark Chen", changeReason: "Updated to reflect new FDA data integrity guidance", keywords: ["data integrity", "ALCOA", "compliance"], fileUrl: "/mock.pdf", createdAt: d(200), updatedAt: d(45) },
  { id: 4, title: "SOP-003: Environmental Monitoring Program", type: "SOP", status: "draft", version: "0.2", ownerId: 1, ownerName: "Dr. Jane Doe", changeReason: "New SOP for expanded cleanroom monitoring", keywords: ["environmental", "monitoring", "cleanroom"], fileUrl: "/mock.pdf", createdAt: d(5), updatedAt: d(1) },
  { id: 5, title: "FORM-001: Equipment Calibration Record", type: "Form", status: "approved", version: "1.0", ownerId: 3, ownerName: "Sarah Kim", changeReason: "Initial creation for calibration tracking", keywords: ["equipment", "calibration", "GMP"], fileUrl: "/mock.pdf", createdAt: d(365), updatedAt: d(60) },
  { id: 6, title: "SOP-004: Change Control Management", type: "SOP", status: "approved", version: "4.1", ownerId: 2, ownerName: "Mark Chen", changeReason: "Major revision to align with ICH Q10", keywords: ["change control", "ICH Q10", "quality system"], fileUrl: "/mock.pdf", createdAt: d(500), updatedAt: d(20) },
  { id: 7, title: "WI-001: HPLC Operation & Maintenance", type: "Work Instruction", status: "review", version: "1.1", ownerId: 3, ownerName: "Sarah Kim", changeReason: "Updated for new HPLC instrument model", keywords: ["HPLC", "analytical", "operation"], fileUrl: "/mock.pdf", createdAt: d(30), updatedAt: d(2) },
  { id: 8, title: "POL-002: Document Control Policy", type: "Policy", status: "approved", version: "2.3", ownerId: 1, ownerName: "Dr. Jane Doe", changeReason: "Bi-annual review; minor clarifications added", keywords: ["document control", "policy", "GxP"], fileUrl: "/mock.pdf", createdAt: d(730), updatedAt: d(30) },
  { id: 9, title: "SOP-005: Deviation and OOS Investigation", type: "SOP", status: "draft", version: "0.1", ownerId: 2, ownerName: "Mark Chen", changeReason: "New SOP for out-of-specification handling", keywords: ["deviation", "OOS", "investigation", "CAPA"], fileUrl: "/mock.pdf", createdAt: d(7), updatedAt: d(1) },
  { id: 10, title: "FORM-002: Training Completion Record", type: "Form", status: "obsolete", version: "1.2", ownerId: 3, ownerName: "Sarah Kim", changeReason: "Superseded by digital training tracking system", keywords: ["training", "records", "personnel"], fileUrl: "/mock.pdf", createdAt: d(800), updatedAt: d(90) },
];

const SEED_AUDIT_LOGS: MockAuditLog[] = [
  { id: 1, documentId: 1, userId: 2, userName: "Mark Chen", action: "create", details: "Document created as draft v1.0", timestamp: d(180) },
  { id: 2, documentId: 1, userId: 1, userName: "Dr. Jane Doe", action: "update", details: "Status changed: draft → review", timestamp: d(175) },
  { id: 3, documentId: 1, userId: 1, userName: "Dr. Jane Doe", action: "approve", details: "Electronically signed and approved. Version 3.2 effective.", timestamp: d(10) },
  { id: 4, documentId: 2, userId: 1, userName: "Dr. Jane Doe", action: "create", details: "New version 2.0 created for batch record revision", timestamp: d(90) },
  { id: 5, documentId: 2, userId: 1, userName: "Dr. Jane Doe", action: "update", details: "Status changed: draft → review", timestamp: d(3) },
  { id: 6, documentId: 3, userId: 2, userName: "Mark Chen", action: "create", details: "Initial policy document created", timestamp: d(200) },
  { id: 7, documentId: 3, userId: 1, userName: "Dr. Jane Doe", action: "approve", details: "Approved after legal review. Effective immediately.", timestamp: d(45) },
];

const SEED_NOTIFICATIONS: MockNotification[] = [
  { id: 1, userId: 1, title: "Document Approved", message: "SOP-001: Raw Material Incoming Inspection has been approved and is now effective.", isRead: true, createdAt: d(10) },
  { id: 2, userId: 1, title: "Review Required", message: "SOP-002: Batch Record Review Process is awaiting your approval. Please review by end of week.", isRead: false, createdAt: d(3) },
  { id: 3, userId: 1, title: "New Document Submitted", message: "WI-001: HPLC Operation & Maintenance has been submitted for review by Sarah Kim.", isRead: false, createdAt: d(2) },
  { id: 4, userId: 1, title: "System Reminder", message: "5 documents are due for annual review in the next 30 days. Visit the Document Library to review them.", isRead: false, createdAt: d(1) },
  { id: 5, userId: 1, title: "Training Due", message: "Your GMP refresher training (TRN-2024-Q1) is due in 7 days. Please complete it promptly.", isRead: true, createdAt: d(5) },
];

let _documents: MockDocument[] = [];
let _auditLogs: MockAuditLog[] = [];
let _notifications: MockNotification[] = [];
let _chatMessages: MockChatMessage[] = [];
let _loaded = false;

function ensureLoaded() {
  if (_loaded) return;
  _loaded = true;
  _documents = load(STORAGE_KEYS.documents, SEED_DOCUMENTS);
  _auditLogs = load(STORAGE_KEYS.auditLogs, SEED_AUDIT_LOGS);
  _notifications = load(STORAGE_KEYS.notifications, SEED_NOTIFICATIONS);
  _chatMessages = load(STORAGE_KEYS.chatMessages, []);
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
