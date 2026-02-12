import { useQuery, useMutation } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  SidebarProvider,
  SidebarTrigger,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ThemeToggle } from "@/components/theme-toggle";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Document } from "@shared/schema";
import {
  FileText,
  Plus,
  Clock,
  Code2,
  Trash2,
  Eye,
  LayoutDashboard,
  Home,
  Sparkles,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

function getLanguageColor(lang: string): string {
  const colors: Record<string, string> = {
    javascript: "bg-chart-4/15 text-chart-4",
    typescript: "bg-chart-2/15 text-chart-2",
    python: "bg-chart-3/15 text-chart-3",
    java: "bg-chart-5/15 text-chart-5",
    go: "bg-chart-3/15 text-chart-3",
    rust: "bg-chart-5/15 text-chart-5",
    "c++": "bg-chart-2/15 text-chart-2",
    ruby: "bg-destructive/15 text-destructive",
  };
  return colors[lang.toLowerCase()] || "bg-primary/15 text-primary";
}

function getStatusInfo(status: string) {
  switch (status) {
    case "completed":
      return { icon: CheckCircle2, label: "Completed", className: "bg-chart-3/15 text-chart-3" };
    case "generating":
      return { icon: Loader2, label: "Generating...", className: "bg-chart-4/15 text-chart-4" };
    case "failed":
      return { icon: AlertCircle, label: "Failed", className: "bg-destructive/15 text-destructive" };
    default:
      return { icon: Clock, label: "Pending", className: "bg-muted text-muted-foreground" };
  }
}

function getDocTypeLabel(docType: string): string {
  const labels: Record<string, string> = {
    documentation: "API Docs",
    readme: "README",
    comments: "Comments",
    guide: "Tech Guide",
  };
  return labels[docType] || docType;
}

function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <div className="p-4 pb-2">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-7 h-7 rounded-md bg-primary">
                <FileText className="h-3.5 w-3.5 text-primary-foreground" />
              </div>
              <span className="font-bold text-sm" data-testid="text-sidebar-brand">
                TechDocGen<span className="text-primary">-AI</span>
              </span>
            </div>
          </div>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={location === "/dashboard"}>
                  <Link href="/dashboard" data-testid="link-sidebar-dashboard">
                    <LayoutDashboard className="h-4 w-4" />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={location === "/generate"}>
                  <Link href="/generate" data-testid="link-sidebar-generate">
                    <Sparkles className="h-4 w-4" />
                    <span>Generate Docs</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link href="/" data-testid="link-sidebar-home">
                    <Home className="h-4 w-4" />
                    <span>Home</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

function DocumentCard({ doc }: { doc: Document }) {
  const { toast } = useToast();
  const statusInfo = getStatusInfo(doc.status);
  const StatusIcon = statusInfo.icon;

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/documents/${doc.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      toast({ title: "Document deleted" });
    },
    onError: () => {
      toast({ title: "Failed to delete document", variant: "destructive" });
    },
  });

  return (
    <Card className="p-5 flex flex-col gap-3 hover-elevate" data-testid={`card-document-${doc.id}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold truncate" data-testid={`text-doc-title-${doc.id}`}>{doc.title}</h3>
          <p className="text-xs text-muted-foreground mt-1">
            <Clock className="inline h-3 w-3 mr-1" />
            {formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true })}
          </p>
        </div>
        <Badge size="sm" className={statusInfo.className} data-testid={`badge-status-${doc.id}`}>
          <StatusIcon className={`h-3 w-3 mr-1 ${doc.status === "generating" ? "animate-spin" : ""}`} />
          {statusInfo.label}
        </Badge>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <Badge size="sm" variant="outline" className={getLanguageColor(doc.language)} data-testid={`badge-lang-${doc.id}`}>
          <Code2 className="h-3 w-3 mr-1" />
          {doc.language}
        </Badge>
        <Badge size="sm" variant="outline" data-testid={`badge-doctype-${doc.id}`}>
          <FileText className="h-3 w-3 mr-1" />
          {getDocTypeLabel(doc.docType)}
        </Badge>
      </div>

      <div className="flex items-center gap-2 mt-auto pt-2">
        {doc.status === "completed" && (
          <Link href={`/document/${doc.id}`}>
            <Button size="sm" variant="outline" data-testid={`button-view-${doc.id}`}>
              <Eye className="h-3.5 w-3.5 mr-1" />
              View
            </Button>
          </Link>
        )}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button size="sm" variant="ghost" className="ml-auto" data-testid={`button-delete-${doc.id}`}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Document</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete "{doc.title}" and its generated documentation.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteMutation.mutate()}
                data-testid={`button-confirm-delete-${doc.id}`}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Card>
  );
}

function DashboardContent() {
  const { data: documents, isLoading } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
  });

  const completedCount = documents?.filter((d) => d.status === "completed").length || 0;
  const totalCount = documents?.length || 0;

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-6xl mx-auto p-6 sm:p-8 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-dashboard-title">Dashboard</h1>
            <p className="text-muted-foreground mt-1" data-testid="text-dashboard-subtitle">Manage your generated documentation</p>
          </div>
          <Link href="/generate">
            <Button data-testid="button-new-doc">
              <Plus className="h-4 w-4 mr-2" />
              New Document
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-5" data-testid="card-stat-total">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalCount}</p>
                <p className="text-xs text-muted-foreground">Total Documents</p>
              </div>
            </div>
          </Card>
          <Card className="p-5" data-testid="card-stat-completed">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-chart-3/10">
                <CheckCircle2 className="h-5 w-5 text-chart-3" />
              </div>
              <div>
                <p className="text-2xl font-bold">{completedCount}</p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
            </div>
          </Card>
          <Card className="p-5" data-testid="card-stat-languages">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-chart-2/10">
                <Code2 className="h-5 w-5 text-chart-2" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {new Set(documents?.map((d) => d.language) || []).size}
                </p>
                <p className="text-xs text-muted-foreground">Languages Used</p>
              </div>
            </div>
          </Card>
        </div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="p-5 space-y-3">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-5 w-16" />
                </div>
              </Card>
            ))}
          </div>
        ) : documents && documents.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {documents.map((doc) => (
              <DocumentCard key={doc.id} doc={doc} />
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center" data-testid="card-empty-state">
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 mx-auto mb-4">
              <Sparkles className="h-7 w-7 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No documents yet</h3>
            <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
              Start by generating documentation from your source code. It only takes a few seconds.
            </p>
            <Link href="/generate">
              <Button data-testid="button-empty-generate">
                <Plus className="h-4 w-4 mr-2" />
                Generate Your First Doc
              </Button>
            </Link>
          </Card>
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center justify-between gap-4 p-3 border-b bg-background shrink-0">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <DashboardContent />
        </div>
      </div>
    </SidebarProvider>
  );
}
