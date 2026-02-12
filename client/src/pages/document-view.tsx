import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "wouter";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/theme-toggle";
import { useToast } from "@/hooks/use-toast";
import type { Document } from "@shared/schema";
import {
  FileText,
  Code2,
  Copy,
  Check,
  ArrowLeft,
  LayoutDashboard,
  Home,
  Sparkles,
  Clock,
  Terminal,
  ExternalLink,
  GitBranch,
} from "lucide-react";
import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { useLocation } from "wouter";

function DocSidebar() {
  const [location] = useLocation();
  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <div className="p-4 pb-2">
            <Link href="/">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-7 h-7 rounded-md bg-primary">
                  <FileText className="h-3.5 w-3.5 text-primary-foreground" />
                </div>
                <span className="font-bold text-sm">
                  TechDocGen<span className="text-primary">-AI</span>
                </span>
              </div>
            </Link>
          </div>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={location === "/dashboard"}>
                  <Link href="/dashboard" data-testid="link-sidebar-dashboard-view">
                    <LayoutDashboard className="h-4 w-4" />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={location === "/generate"}>
                  <Link href="/generate" data-testid="link-sidebar-generate-view">
                    <Sparkles className="h-4 w-4" />
                    <span>Generate Docs</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link href="/" data-testid="link-sidebar-home-view">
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

function DocumentContent() {
  const params = useParams<{ id: string }>();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const { data: doc, isLoading } = useQuery<Document>({
    queryKey: ["/api/documents", params.id],
  });

  const handleCopy = () => {
    if (doc?.generatedDoc) {
      navigator.clipboard.writeText(doc.generatedDoc);
      setCopied(true);
      toast({ title: "Documentation copied to clipboard" });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 overflow-auto">
        <div className="max-w-5xl mx-auto p-6 sm:p-8 space-y-6">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Document not found</h3>
          <p className="text-muted-foreground mb-4">This document may have been deleted.</p>
          <Link href="/dashboard">
            <Button data-testid="button-back-dashboard">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-5xl mx-auto p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link href="/dashboard">
                <Button size="sm" variant="ghost" data-testid="button-back">
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Back
                </Button>
              </Link>
            </div>
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-doc-view-title">{doc.title}</h1>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <Badge variant="outline" data-testid="badge-view-lang">
                <Code2 className="h-3 w-3 mr-1" />
                {doc.language}
              </Badge>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true })}
              </span>
              {doc.repoUrl && (
                <a
                  href={doc.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-primary flex items-center gap-1"
                  data-testid="link-repo-url"
                >
                  <GitBranch className="h-3 w-3" />
                  Repository
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
          <Button onClick={handleCopy} variant="outline" data-testid="button-copy-docs">
            {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
            {copied ? "Copied" : "Copy Markdown"}
          </Button>
        </div>

        <Tabs defaultValue="docs" className="space-y-4">
          <TabsList data-testid="tabs-document">
            <TabsTrigger value="docs" data-testid="tab-docs">
              <FileText className="h-4 w-4 mr-1.5" />
              Documentation
            </TabsTrigger>
            <TabsTrigger value="source" data-testid="tab-source">
              <Terminal className="h-4 w-4 mr-1.5" />
              Source Code
            </TabsTrigger>
          </TabsList>

          <TabsContent value="docs">
            <Card className="p-6 sm:p-8">
              {doc.generatedDoc ? (
                <div
                  className="prose prose-sm dark:prose-invert max-w-none
                    prose-headings:font-semibold prose-headings:tracking-tight
                    prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg
                    prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-sm prose-code:font-mono prose-code:text-sm
                    prose-pre:bg-card prose-pre:border prose-pre:rounded-md
                    prose-a:text-primary
                    prose-strong:font-semibold
                    prose-p:leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: formatMarkdown(doc.generatedDoc) }}
                  data-testid="text-generated-doc"
                />
              ) : (
                <p className="text-muted-foreground">No documentation generated yet.</p>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="source">
            <Card className="p-0 overflow-hidden">
              <div className="bg-card p-3 border-b flex items-center gap-2">
                <Terminal className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs font-mono text-muted-foreground">{doc.language}</span>
              </div>
              <pre className="p-6 text-sm font-mono overflow-x-auto leading-relaxed whitespace-pre-wrap" data-testid="text-source-code">
                {doc.sourceCode}
              </pre>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function formatMarkdown(md: string): string {
  let html = md;
  html = html.replace(/^### (.*$)/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gm, '<h1>$1</h1>');
  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code class="language-$1">$2</code></pre>');
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  html = html.replace(/^- (.*$)/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>');
  html = html.replace(/^\d+\. (.*$)/gm, '<li>$1</li>');
  html = html.replace(/^(?!<[hupol])(.*\S.*)$/gm, '<p>$1</p>');
  html = html.replace(/\n{2,}/g, '\n');
  return html;
}

export default function DocumentView() {
  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <DocSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center justify-between gap-4 p-3 border-b bg-background shrink-0">
            <SidebarTrigger data-testid="button-sidebar-toggle-view" />
            <ThemeToggle />
          </header>
          <DocumentContent />
        </div>
      </div>
    </SidebarProvider>
  );
}
