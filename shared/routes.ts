import { z } from 'zod';

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export const api = {
  documents: {
    list: { path: '/api/documents' },
    get: { path: '/api/documents/:id' },
    create: { path: '/api/documents' },
    update: { path: '/api/documents/:id' },
    audit: { path: '/api/documents/:id/audit' },
  },
  notifications: {
    list: { path: '/api/notifications' },
    markRead: { path: '/api/notifications/:id/read' },
  },
  chat: {
    messages: { path: '/api/chat/messages' },
    send: { path: '/api/chat/messages' },
  },
};
