import { useDocuments } from "@/hooks/use-documents";
import { LayoutShell } from "@/components/layout-shell";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Clock, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import type { MockDocument } from "@/lib/mock-store";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { data: documents, isLoading } = useDocuments({ status: "all" });

  const stats = {
    draft: documents?.items.filter((d: MockDocument) => d.status === "draft").length || 0,
    review: documents?.items.filter((d: MockDocument) => d.status === "review").length || 0,
    approved: documents?.items.filter((d: MockDocument) => d.status === "approved").length || 0,
    total: documents?.total || 0,
  };

  const myTasks: MockDocument[] = documents?.items
    .filter((d: MockDocument) => d.status === "review" || d.status === "draft")
    .slice(0, 5) || [];

  return (
    <LayoutShell>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-2">Welcome back to the Quality Management System.</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Drafts in Progress"
            value={stats.draft}
            icon={FileText}
            isLoading={isLoading}
            color="text-slate-600"
            bg="bg-slate-50"
          />
          <KpiCard
            title="Pending Review"
            value={stats.review}
            icon={Clock}
            isLoading={isLoading}
            color="text-amber-600"
            bg="bg-amber-50"
          />
          <KpiCard
            title="Approved Docs"
            value={stats.approved}
            icon={CheckCircle2}
            isLoading={isLoading}
            color="text-emerald-600"
            bg="bg-emerald-50"
          />
          <KpiCard
            title="Action Required"
            value={2} // Mocked hardcoded for demo
            icon={AlertCircle}
            isLoading={isLoading}
            color="text-rose-600"
            bg="bg-rose-50"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* My Tasks */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold font-display">My Tasks</h2>
              <Link href="/documents">
                <Button variant="ghost" className="text-primary p-0 h-auto hover:bg-transparent" onClick={() => setLocation("/documents")}>View all tasks <ArrowRight className="w-4 h-4 ml-1" /></Button>
              </Link>
            </div>
            
            <Card className="border-border/60 shadow-sm hover:shadow-md transition-shadow duration-300">
              <CardContent className="p-0">
                {isLoading ? (
                  <div className="p-6 space-y-4">
                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
                  </div>
                ) : myTasks.length > 0 ? (
                  <div className="divide-y divide-border/50">
                    {myTasks.map((doc) => (
                      <Link key={doc.id} href={`/documents/${doc.id}`}>
                        <div className="p-4 hover:bg-muted/30 transition-colors cursor-pointer flex items-center justify-between group">
                          <div className="flex items-center gap-4">
                            <div className="p-2 rounded-lg bg-primary/5 text-primary group-hover:bg-primary/10 transition-colors">
                              <FileText className="w-5 h-5" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">{doc.title}</h4>
                              <p className="text-xs text-muted-foreground mt-0.5">Version {doc.version} • {doc.type}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <StatusBadge status={doc.status} />
                            <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-muted-foreground">
                    <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p>You're all caught up! No pending tasks.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold font-display">Recent Activity</h2>
            <Card className="h-full border-border/60 shadow-sm bg-muted/20">
              <CardContent className="p-6">
                <div className="space-y-8 relative before:absolute before:inset-0 before:ml-2.5 before:w-0.5 before:bg-border/50 before:h-full before:z-0">
                  {[1, 2, 3, 4].map((_, i) => (
                    <div key={i} className="relative z-10 pl-8">
                      <div className="absolute left-0 top-1 w-5 h-5 rounded-full bg-background border-2 border-primary ring-4 ring-background" />
                      <div>
                        <p className="text-sm font-medium text-foreground">SOP-00{i + 1} Approved</p>
                        <p className="text-xs text-muted-foreground mt-1">By Dr. Jane Doe • 2 hours ago</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </LayoutShell>
  );
}

function KpiCard({ title, value, icon: Icon, isLoading, color, bg }: any) {
  return (
    <Card className="border-border/60 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className={`p-2 rounded-full ${bg} ${color}`}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <div className="text-2xl font-bold font-display text-foreground">{value}</div>
        )}
        <p className="text-xs text-muted-foreground mt-1">
          +20.1% from last month
        </p>
      </CardContent>
    </Card>
  );
}
