import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { mockStore, type MockDocument, type MockAuditLog } from "@/lib/mock-store";

export function useDocuments(params?: { search?: string; status?: string; type?: string; owner?: string }) {
  return useQuery({
    queryKey: ["/api/documents", params],
    queryFn: () => {
      return new Promise<{ items: MockDocument[]; total: number; page: number; limit: number }>((resolve) => {
        setTimeout(() => resolve(mockStore.documents.list(params)), 150);
      });
    },
    staleTime: 0,
  });
}

export function useDocument(id: number) {
  return useQuery({
    queryKey: ["/api/documents", id],
    queryFn: () => {
      return new Promise<MockDocument | undefined>((resolve) => {
        setTimeout(() => resolve(mockStore.documents.get(id)), 100);
      });
    },
    enabled: !!id,
    staleTime: 0,
  });
}

export function useAuditLogs(documentId: number) {
  return useQuery<MockAuditLog[]>({
    queryKey: ["/api/documents/audit", documentId],
    queryFn: () => {
      return new Promise<MockAuditLog[]>((resolve) => {
        setTimeout(() => resolve(mockStore.auditLogs.forDocument(documentId)), 100);
      });
    },
    enabled: !!documentId,
    staleTime: 0,
  });
}

export function useCreateDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Omit<MockDocument, "id" | "createdAt" | "updatedAt">) => {
      await new Promise(r => setTimeout(r, 400));
      return mockStore.documents.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
    },
  });
}

export function useUpdateDocumentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status, changeReason }: { id: number; status: string; changeReason?: string }) => {
      await new Promise(r => setTimeout(r, 400));
      const existing = mockStore.documents.get(id);
      if (!existing) throw new Error("Document not found");
      const action = status === "approved" ? "approve" : "update";
      const details = `Status changed: ${existing.status} → ${status}${changeReason ? `. Reason: ${changeReason}` : ""}`;
      const updated = mockStore.documents.update(id, { status: status as MockDocument["status"], changeReason });
      mockStore.auditLogs.add({ documentId: id, userId: 1, userName: "Dr. Jane Doe", action, details });
      if (status === "approved") {
        mockStore.notifications.add({
          userId: 1,
          title: "Document Approved",
          message: `${existing.title} has been approved and is now effective.`,
          isRead: false,
        });
      }
      return updated!;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      queryClient.invalidateQueries({ queryKey: ["/api/documents", data.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/documents/audit", data.id] });
    },
  });
}
