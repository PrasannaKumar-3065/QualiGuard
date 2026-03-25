import { useState, useEffect, useCallback } from "react";
import { LayoutShell } from "@/components/layout-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, CheckCheck } from "lucide-react";
import { format } from "date-fns";
import { mockStore, type MockNotification } from "@/lib/mock-store";
import { cn } from "@/lib/utils";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<MockNotification[]>([]);

  const refresh = useCallback(() => {
    setNotifications(mockStore.notifications.list());
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleMarkRead = (id: number) => {
    mockStore.notifications.markRead(id);
    refresh();
  };

  const handleMarkAllRead = () => {
    mockStore.notifications.markAllRead();
    refresh();
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <LayoutShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold tracking-tight text-foreground">Notifications</h1>
            <p className="text-muted-foreground mt-1 text-sm">Stay updated with document changes and system alerts.</p>
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={handleMarkAllRead} className="gap-2" data-testid="button-mark-all-read">
              <CheckCheck className="w-4 h-4" />
              Mark all as read
            </Button>
          )}
        </div>

        <Card className="border-border/50 shadow-sm">
          <CardHeader className="border-b bg-muted/30 p-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Bell className="w-4 h-4 text-primary" />
              All Notifications
              {unreadCount > 0 && (
                <span className="ml-auto bg-primary text-primary-foreground text-xs font-bold rounded-full px-2 py-0.5" data-testid="text-unread-count">
                  {unreadCount} unread
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {notifications.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">
                <Bell className="w-10 h-10 mx-auto mb-3 opacity-20" />
                <p className="text-sm">No notifications yet.</p>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={cn(
                      "p-4 flex gap-4 transition-colors hover:bg-muted/30 cursor-pointer",
                      !notif.isRead && "bg-primary/5"
                    )}
                    onClick={() => handleMarkRead(notif.id)}
                    data-testid={`notification-item-${notif.id}`}
                  >
                    <div className={cn(
                      "h-10 w-10 rounded-full flex items-center justify-center shrink-0",
                      !notif.isRead ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                    )}>
                      <Bell className="w-5 h-5" />
                    </div>
                    <div className="flex-1 space-y-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {!notif.isRead && <span className="w-2 h-2 rounded-full bg-primary shrink-0" />}
                          <h4 className="text-sm font-semibold truncate" data-testid={`text-notif-title-${notif.id}`}>{notif.title}</h4>
                        </div>
                        <span className="text-[10px] text-muted-foreground font-medium shrink-0">
                          {format(new Date(notif.createdAt), "MMM d, h:mm a")}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed pl-4">
                        {notif.message}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </LayoutShell>
  );
}
