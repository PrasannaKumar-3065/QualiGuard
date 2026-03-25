import { useState } from "react";
import { useRoute } from "wouter";
import { useDocument, useAuditLogs, useUpdateDocumentStatus } from "@/hooks/use-documents";
import { useUserStore } from "@/stores/use-user-store";
import type { MockAuditLog } from "@/lib/mock-store";
import { LayoutShell } from "@/components/layout-shell";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { AlertCircle, CheckCircle2, FileText, History, Shield, ArrowLeft } from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";
import { Link } from "wouter";
import { format } from "date-fns";

// Configure worker for react-pdf
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

export default function DocumentDetail() {
  const [, params] = useRoute("/documents/:id");
  const id = parseInt(params?.id || "0");
  const { data: doc, isLoading } = useDocument(id);
  const { data: logs } = useAuditLogs(id);
  const { user } = useUserStore();
  const updateStatus = useUpdateDocumentStatus();

  const [signatureOpen, setSignatureOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [numPages, setNumPages] = useState<number>(0);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
  }

  const handleApprove = async () => {
    try {
      await updateStatus.mutateAsync({ id, status: "approved" });
      setSignatureOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleReject = () => updateStatus.mutate({ id, status: "draft", changeReason: "Rejected by approver" });
  const handleSubmit = () => updateStatus.mutate({ id, status: "review" });

  if (isLoading) {
    return (
      <LayoutShell>
        <div className="space-y-4">
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-[600px] w-full" />
        </div>
      </LayoutShell>
    );
  }

  if (!doc) return <LayoutShell>Document not found</LayoutShell>;

  const canApprove = user.role === "admin" && doc.status === "review";
  const canSubmit = doc.status === "draft";
  const isApproved = doc.status === "approved";

  return (
    <LayoutShell>
      <div className="mb-6 flex items-center gap-4">
        <Link href="/documents">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5 text-muted-foreground" />
          </Button>
        </Link>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-display font-bold text-foreground">{doc.title}</h1>
            <StatusBadge status={doc.status} />
          </div>
          <p className="text-muted-foreground text-sm font-mono mt-1">ID: {doc.id} • v{doc.version}</p>
        </div>
        
        <div className="ml-auto flex gap-2">
          {canSubmit && (
            <Button onClick={handleSubmit} disabled={updateStatus.isPending}>
              Submit for Review
            </Button>
          )}
          {canApprove && (
            <>
              <Button variant="outline" className="text-destructive hover:text-destructive" onClick={handleReject} disabled={updateStatus.isPending}>
                Reject
              </Button>
              <Dialog open={signatureOpen} onOpenChange={setSignatureOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                    <Shield className="w-4 h-4 mr-2" /> Approve
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Electronic Signature</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="bg-muted/50 p-4 rounded-lg text-sm border border-border">
                      <p className="font-semibold text-foreground">Meaning of Signature:</p>
                      <p className="text-muted-foreground">I have reviewed and approve this document.</p>
                    </div>
                    <div className="grid gap-2">
                      <Label>Username</Label>
                      <Input value={user.name} disabled className="bg-muted" />
                    </div>
                    <div className="grid gap-2">
                      <Label>Password</Label>
                      <Input 
                        type="password" 
                        value={password} 
                        onChange={e => setPassword(e.target.value)}
                        placeholder="Enter your password to sign"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={handleApprove} disabled={!password || updateStatus.isPending}>
                      {updateStatus.isPending ? "Signing..." : "Sign & Approve"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content: PDF Viewer */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-border shadow-sm overflow-hidden relative min-h-[600px] bg-slate-100 dark:bg-slate-900 flex flex-col">
             {/* Watermark overlay */}
            {isApproved && (
              <div className="watermark z-50 pointer-events-none">
                CONTROLLED COPY
              </div>
            )}
            
            <div className="flex-1 flex justify-center p-8 overflow-auto">
              {/* Note: In a real app, fileUrl would be a real PDF. Here we mock it or use a sample if available */}
              <Document
                file="https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf" 
                onLoadSuccess={onDocumentLoadSuccess}
                loading={<div className="flex items-center gap-2 text-muted-foreground"><div className="animate-spin rounded-full h-4 w-4 border-2 border-primary border-t-transparent"/> Loading PDF...</div>}
                error={<div className="text-destructive flex items-center gap-2"><AlertCircle className="w-5 h-5"/> Failed to load PDF preview</div>}
              >
                {Array.from(new Array(numPages), (el, index) => (
                  <Page 
                    key={`page_${index + 1}`} 
                    pageNumber={index + 1} 
                    className="mb-4 shadow-lg" 
                    width={600}
                    renderTextLayer={false}
                    renderAnnotationLayer={false}
                  />
                ))}
              </Document>
            </div>
          </Card>
        </div>

        {/* Sidebar: Metadata & History */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Metadata</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="text-muted-foreground text-xs uppercase font-semibold">Type</label>
                  <p className="font-medium">{doc.type}</p>
                </div>
                <div>
                  <label className="text-muted-foreground text-xs uppercase font-semibold">Owner</label>
                  <p className="font-medium">{doc.ownerName}</p>
                </div>
                <div>
                  <label className="text-muted-foreground text-xs uppercase font-semibold">Created</label>
                  <p className="font-medium">{format(new Date(doc.createdAt!), "MMM d, yyyy")}</p>
                </div>
                <div>
                  <label className="text-muted-foreground text-xs uppercase font-semibold">Updated</label>
                  <p className="font-medium">{format(new Date(doc.updatedAt!), "MMM d, yyyy")}</p>
                </div>
              </div>
              <Separator />
              <div>
                <label className="text-muted-foreground text-xs uppercase font-semibold">Keywords</label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {doc.keywords?.map(k => (
                    <span key={k} className="px-2 py-1 bg-muted rounded-md text-xs text-muted-foreground border border-border">
                      {k}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="history">
            <TabsList className="w-full">
              <TabsTrigger value="history" className="flex-1"><History className="w-4 h-4 mr-2"/> Audit Trail</TabsTrigger>
              <TabsTrigger value="versions" className="flex-1"><FileText className="w-4 h-4 mr-2"/> Versions</TabsTrigger>
            </TabsList>
            <TabsContent value="history" className="mt-4">
              <Card>
                <CardContent className="p-0">
                  <div className="max-h-[400px] overflow-y-auto">
                    {logs?.map((log, i) => (
                      <div key={log.id} className={`p-4 text-sm ${i !== logs.length - 1 ? 'border-b border-border' : ''}`}>
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-semibold text-foreground">{log.action.toUpperCase()}</span>
                          <span className="text-xs text-muted-foreground">{format(new Date(log.timestamp!), "MMM d, HH:mm")}</span>
                        </div>
                        <p className="text-muted-foreground text-xs">by <span className="text-foreground font-medium">{log.userName}</span></p>
                        {log.details && <p className="mt-2 text-xs bg-muted/50 p-2 rounded border border-border/50">{log.details}</p>}
                      </div>
                    ))}
                    {!logs?.length && <div className="p-4 text-center text-muted-foreground text-sm">No history found</div>}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="versions" className="mt-4">
              <Card>
                <CardContent className="p-4 text-center text-muted-foreground text-sm">
                  Only current version (1.0) available.
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </LayoutShell>
  );
}
