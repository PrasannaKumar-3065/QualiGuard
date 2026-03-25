import React, { useState } from "react";
import { useDocuments } from "@/hooks/use-documents";
import type { MockDocument } from "@/lib/mock-store";
import { LayoutShell } from "@/components/layout-shell";
import { StatusBadge } from "@/components/status-badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Filter, RefreshCw, FilePlus } from "lucide-react";
import { Link } from "wouter";
import { useVirtualizer } from "@tanstack/react-virtual";

export default function DocumentLibrary() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  
  const { data, isLoading, refetch, isRefetching } = useDocuments({ 
    search, 
    status: statusFilter, 
    type: typeFilter 
  });

  const parentRef = React.useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: data?.items.length || 0,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 64, // 64px row height
    overscan: 5,
  });

  return (
    <LayoutShell>
      <div className="flex flex-col h-[calc(100vh-8rem)]">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Document Library</h1>
            <p className="text-muted-foreground mt-1">Manage and track controlled documents.</p>
          </div>
          <Link href="/documents/upload">
            <Button className="shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all">
              <FilePlus className="w-4 h-4 mr-2" />
              New Document
            </Button>
          </Link>
        </div>

        {/* Toolbar */}
        <div className="bg-card border border-border rounded-xl p-4 shadow-sm mb-6 flex flex-col lg:flex-row gap-4 items-center">
          <div className="relative w-full lg:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search by title, ID, or content..." 
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <div className="flex w-full lg:w-auto gap-3 flex-1 overflow-x-auto pb-1 lg:pb-0">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <Filter className="w-3.5 h-3.5 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="review">In Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="obsolete">Obsolete</SelectItem>
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[140px]">
                <Filter className="w-3.5 h-3.5 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="SOP">SOP</SelectItem>
                <SelectItem value="Policy">Policy</SelectItem>
                <SelectItem value="Form">Form</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex-1" />
            
            <Button variant="ghost" size="icon" onClick={() => refetch()} className={isRefetching ? "animate-spin" : ""}>
              <RefreshCw className="w-4 h-4 text-muted-foreground" />
            </Button>
          </div>
        </div>

        {/* Virtualized Table Container */}
        <div className="flex-1 bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 p-4 border-b border-border bg-muted/40 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            <div className="col-span-1">ID</div>
            <div className="col-span-4">Title</div>
            <div className="col-span-2">Version</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2">Owner</div>
            <div className="col-span-1 text-right">Updated</div>
          </div>

          {/* Table Body */}
          <div 
            ref={parentRef} 
            className="flex-1 overflow-auto"
          >
            {isLoading ? (
              <div className="p-4 space-y-4">
                {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : data?.items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground p-8">
                <Search className="w-12 h-12 mb-4 opacity-20" />
                <p>No documents found matching your filters.</p>
                <Button variant="ghost" onClick={() => { setSearch(""); setStatusFilter("all"); setTypeFilter("all"); }}>
                  Clear all filters
                </Button>
              </div>
            ) : (
              <div
                style={{
                  height: `${rowVirtualizer.getTotalSize()}px`,
                  width: '100%',
                  position: 'relative',
                }}
              >
                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const doc: MockDocument | undefined = data?.items[virtualRow.index];
                  if (!doc) return null;
                  
                  return (
                    <Link key={doc.id} href={`/documents/${doc.id}`}>
                      <div
                        className="absolute top-0 left-0 w-full group transition-colors hover:bg-muted/50 border-b border-border/50 cursor-pointer"
                        style={{
                          height: `${virtualRow.size}px`,
                          transform: `translateY(${virtualRow.start}px)`,
                        }}
                      >
                        <div className="grid grid-cols-12 gap-4 px-4 h-full items-center text-sm">
                          <div className="col-span-1 font-mono text-muted-foreground">#{doc.id}</div>
                          <div className="col-span-4 font-medium text-foreground group-hover:text-primary transition-colors truncate pr-4">
                            {doc.title}
                          </div>
                          <div className="col-span-2 text-muted-foreground">v{doc.version}</div>
                          <div className="col-span-2">
                            <StatusBadge status={doc.status} />
                          </div>
                          <div className="col-span-2 flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold">
                              {doc.ownerName[0]}
                            </div>
                            <span className="truncate text-muted-foreground">{doc.ownerName}</span>
                          </div>
                          <div className="col-span-1 text-right text-xs text-muted-foreground font-mono">
                            {new Date(doc.updatedAt!).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </LayoutShell>
  );
}
