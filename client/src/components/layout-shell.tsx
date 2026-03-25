import { Link, useLocation } from "wouter";
import { useUserStore } from "@/stores/use-user-store";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Files,
  Upload,
  LogOut,
  Bell,
  Search,
  Menu,
  ShieldCheck,
  MessageSquare,
  X,
  Send
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useState, useRef, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { mockStore, getAiResponse, type MockChatMessage, type MockNotification } from "@/lib/mock-store";

function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<MockChatMessage[]>([]);
  const [isPending, setIsPending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setMessages(mockStore.chat.messages());
    }
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      const viewport = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (viewport) viewport.scrollTop = viewport.scrollHeight;
    }
  }, [messages]);

  const handleSend = useCallback(async () => {
    const content = input.trim();
    if (!content || isPending) return;
    setInput("");
    setIsPending(true);

    mockStore.chat.send(content);
    setMessages(mockStore.chat.messages());

    await new Promise(r => setTimeout(r, 900));
    const aiText = getAiResponse(content);
    mockStore.chat.receiveAi(aiText);
    setMessages(mockStore.chat.messages());
    mockStore.notifications.add({
      userId: 1,
      title: "Qema responded",
      message: aiText.slice(0, 80) + (aiText.length > 80 ? "..." : ""),
      isRead: false,
    });
    setIsPending(false);
  }, [input, isPending]);

  return (
    <>
      <Button
        size="icon"
        className="fixed bottom-6 right-6 h-12 w-12 rounded-full shadow-lg z-50"
        onClick={() => setIsOpen(!isOpen)}
        data-testid="button-chat-toggle"
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
      </Button>

      {isOpen && (
        <Card className="fixed bottom-20 right-6 w-80 h-96 shadow-2xl z-50 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5">
          <CardHeader className="p-4 border-b bg-primary text-primary-foreground flex flex-row items-center justify-between shrink-0">
            <CardTitle className="text-sm font-bold">Qema - DMS Assistant</CardTitle>
            <Button variant="ghost" size="icon" className="h-6 w-6 text-primary-foreground hover:bg-primary-foreground/20" onClick={() => { mockStore.chat.clear(); setMessages([]); }}>
              <X className="h-3 w-3" />
            </Button>
          </CardHeader>
          <CardContent className="flex-1 p-0 flex flex-col overflow-hidden min-h-0">
            <ScrollArea className="flex-1 p-4" ref={scrollRef}>
              <div className="space-y-3">
                {messages.length === 0 && (
                  <div className="text-center space-y-2 py-4">
                    <p className="text-xs text-muted-foreground">Hi! I'm Qema, your QMS assistant.</p>
                    <p className="text-xs text-muted-foreground">Ask me about document workflows, compliance, or how to use this system.</p>
                  </div>
                )}
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.isFromAi ? "justify-start" : "justify-end"}`}>
                    <div
                      className={cn(
                        "max-w-[85%] p-2.5 rounded-lg text-xs leading-relaxed whitespace-pre-wrap",
                        msg.isFromAi
                          ? "bg-muted text-muted-foreground rounded-tl-none"
                          : "bg-primary text-primary-foreground rounded-tr-none"
                      )}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}
                {isPending && (
                  <div className="flex justify-start">
                    <div className="bg-muted text-muted-foreground rounded-lg rounded-tl-none p-2.5 text-xs flex gap-1 items-center">
                      <span className="animate-bounce delay-0">•</span>
                      <span className="animate-bounce delay-100">•</span>
                      <span className="animate-bounce delay-200">•</span>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
            <form
              className="p-3 border-t flex gap-2 shrink-0"
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            >
              <Input
                placeholder="Ask Qema anything..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="h-8 text-xs"
                disabled={isPending}
                data-testid="input-chat"
              />
              <Button size="icon" type="submit" className="h-8 w-8 shrink-0" disabled={isPending || !input.trim()} data-testid="button-chat-send">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </>
  );
}

interface LayoutShellProps {
  children: React.ReactNode;
}

export function LayoutShell({ children }: LayoutShellProps) {
  const [location, setLocation] = useLocation();
  const { user, logout } = useUserStore();
  const [notifications, setNotifications] = useState<MockNotification[]>([]);

  const refreshNotifications = useCallback(() => {
    setNotifications(mockStore.notifications.list());
  }, []);

  useEffect(() => {
    refreshNotifications();
    const interval = setInterval(refreshNotifications, 5000);
    return () => clearInterval(interval);
  }, [refreshNotifications]);

  const unreadCount = notifications.filter(n => !n.isRead).length;
  const recentNotifs = notifications.slice(0, 4);

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/documents", label: "Document Library", icon: Files },
    { href: "/documents/upload", label: "Upload Document", icon: Upload },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-card border-r border-border hidden md:flex flex-col fixed inset-y-0 z-30 shadow-sm">
        <div className="h-16 flex items-center px-6 border-b border-border bg-card/50 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-primary">
            <ShieldCheck className="w-8 h-8 fill-primary text-primary-foreground" />
            <span className="font-display font-bold text-xl tracking-tight text-foreground">
              QualiGuard
            </span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 px-2">
            Main Menu
          </div>
          {navItems.map((item) => {
            const isActive = location === item.href || (location.startsWith(item.href) && item.href !== "/dashboard");
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer group",
                    isActive
                      ? "bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border bg-muted/20">
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9 border border-border">
              <AvatarImage src={user.avatarUrl} alt={user.name} />
              <AvatarFallback className="font-display font-bold text-primary">
                {user.name.split(" ").map((n) => n[0]).join("")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground truncate capitalize">{user.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen transition-all duration-300">
        {/* Top Header */}
        <header className="h-16 bg-card/80 backdrop-blur-md border-b border-border sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6 lg:px-8 shadow-sm">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="w-5 h-5" />
            </Button>
            <div className="hidden sm:flex items-center text-sm text-muted-foreground">
              <span className="font-medium text-foreground mr-2">{user.tenant}</span>
              <Badge variant="outline" className="font-mono text-xs bg-slate-50 dark:bg-slate-900">
                v2.4.0
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
              <Search className="w-5 h-5" />
            </Button>

            <DropdownMenu onOpenChange={(open) => { if (open) refreshNotifications(); }}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground relative" data-testid="button-notifications">
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-3 right-3 w-2 h-2 bg-destructive rounded-full border-2 border-background" data-testid="badge-unread-count" />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel className="flex items-center justify-between">
                  <span>Notifications</span>
                  {unreadCount > 0 && (
                    <Button variant="ghost" size="sm" className="h-auto py-0 px-1 text-xs text-muted-foreground" onClick={() => { mockStore.notifications.markAllRead(); refreshNotifications(); }}>
                      Mark all read
                    </Button>
                  )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="max-h-[300px] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-xs text-muted-foreground">No notifications</div>
                  ) : (
                    recentNotifs.map((notif) => (
                      <DropdownMenuItem
                        key={notif.id}
                        className={cn("flex flex-col items-start p-3 gap-1 cursor-pointer", !notif.isRead && "bg-primary/5")}
                        onClick={() => { mockStore.notifications.markRead(notif.id); refreshNotifications(); }}
                      >
                        <div className="flex items-center gap-2 w-full">
                          {!notif.isRead && <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />}
                          <span className="font-semibold text-xs flex-1">{notif.title}</span>
                        </div>
                        <span className="text-[10px] text-muted-foreground line-clamp-2 pl-3.5">{notif.message}</span>
                      </DropdownMenuItem>
                    ))
                  )}
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="justify-center text-primary font-medium cursor-pointer"
                  onClick={() => setLocation("/notifications")}
                >
                  View all notifications
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <div className="h-6 w-px bg-border mx-1" />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 px-2 hover:bg-muted" data-testid="button-user-menu">
                  <span className="hidden sm:inline-block text-sm font-medium">{user.name}</span>
                  <Avatar className="h-7 w-7 sm:hidden">
                    <AvatarFallback>{user.name[0]}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Profile Settings</DropdownMenuItem>
                <DropdownMenuItem>Preferences</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive focus:text-destructive cursor-pointer" onClick={logout} data-testid="button-logout">
                  <LogOut className="w-4 h-4 mr-2" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
            {children}
          </div>
        </main>
      </div>
      <ChatBot />
    </div>
  );
}
