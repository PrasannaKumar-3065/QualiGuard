import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertDocument } from "@shared/schema";

// Helper to handle Zod parsing safely
async function fetchAndValidate<T>(url: string, schema: { parse: (data: unknown) => T }) {
  const res = await fetch(url, { credentials: "include" });
  if (!res.ok) throw new Error(`Failed to fetch: ${res.statusText}`);
  const data = await res.json();
  return schema.parse(data);
}

// --- QUERIES ---

export function useDocuments(params?: { search?: string; status?: string; type?: string; owner?: string }) {
  // Construct query string for caching key
  const queryKey = [api.documents.list.path, params];
  
  return useQuery({
    queryKey,
    queryFn: async () => {
      // Manual query string construction since our simple buildUrl might not handle all params
      const url = new URL(api.documents.list.path, window.location.origin);
      if (params?.search) url.searchParams.set("search", params.search);
      if (params?.status && params.status !== "all") url.searchParams.set("status", params.status);
      if (params?.type && params.type !== "all") url.searchParams.set("type", params.type);
      if (params?.owner) url.searchParams.set("owner", params.owner);

      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch documents");
      
      const data = await res.json();
      return api.documents.list.responses[200].parse(data);
    },
  });
}

export function useDocument(id: number) {
  return useQuery({
    queryKey: [api.documents.get.path, id],
    queryFn: () => {
      const url = buildUrl(api.documents.get.path, { id });
      return fetchAndValidate(url, api.documents.get.responses[200]);
    },
    enabled: !!id,
  });
}

export function useAuditLogs(documentId: number) {
  return useQuery({
    queryKey: [api.documents.audit.path.replace(":id", String(documentId))],
    queryFn: () => {
      const url = buildUrl(api.documents.audit.path, { id: documentId });
      return fetchAndValidate(url, api.documents.audit.responses[200]);
    },
    enabled: !!documentId,
  });
}

// --- MUTATIONS ---

export function useCreateDocument() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: InsertDocument) => {
      const res = await fetch(api.documents.create.path, {
        method: api.documents.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.documents.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create document");
      }
      
      return api.documents.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.documents.list.path] });
    },
  });
}

export function useUpdateDocumentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status, changeReason }: { id: number, status: string, changeReason?: string }) => {
      const url = buildUrl(api.documents.update.path, { id });
      const res = await fetch(url, {
        method: api.documents.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, changeReason }), // Partial update
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to update status");
      return api.documents.update.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.documents.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.documents.get.path, data.id] });
      queryClient.invalidateQueries({ queryKey: [api.documents.audit.path.replace(":id", String(data.id))] });
    }
  });
}
