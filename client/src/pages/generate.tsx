import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { ThemeToggle } from "@/components/theme-toggle";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  FileText,
  Sparkles,
  ArrowRight,
  LayoutDashboard,
  Home,
  Loader2,
  Terminal,
  BookOpen,
  MessageSquare,
  FileCode,
  GitBranch,
  FolderTree,
  Search,
  CheckSquare,
  XSquare,
  File,
  Folder,
} from "lucide-react";
import { SiGithub } from "react-icons/si";

const languages = [
  "JavaScript", "TypeScript", "Python", "Java", "Go", "Rust",
  "C++", "C#", "Ruby", "PHP", "Swift", "Kotlin", "Scala", "Other",
];

const docTypes = [
  { value: "documentation", label: "API Documentation", icon: FileText, description: "Complete docs with parameters and return types" },
  { value: "readme", label: "README File", icon: BookOpen, description: "Professional README with setup and usage" },
  { value: "comments", label: "Code Comments", icon: MessageSquare, description: "Inline documentation and JSDoc/docstrings" },
  { value: "guide", label: "Technical Guide", icon: FileCode, description: "In-depth guide explaining architecture" },
];

const generateFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  language: z.string().min(1, "Please select a language"),
  docType: z.string().default("documentation"),
  repoUrl: z.string().url("Please enter a valid URL").min(1, "Repository URL is required"),
});

type GenerateFormValues = z.infer<typeof generateFormSchema>;

function buildFileTree(paths: string[]): Map<string, string[]> {
  const dirs = new Map<string, string[]>();
  dirs.set("", []);

  for (const p of paths) {
    const parts = p.split("/");
    if (parts.length === 1) {
      dirs.get("")!.push(p);
    } else {
      const dir = parts.slice(0, -1).join("/");
      if (!dirs.has(dir)) {
        dirs.set(dir, []);
      }
      dirs.get(dir)!.push(p);
    }
  }

  return dirs;
}

function GenerateSidebar() {
  const [location] = useLocation();
  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <div className="p-4 pb-2">
            <Link href="/">
              <div className="flex items-center gap-2" data-testid="link-sidebar-brand-gen">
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
                  <Link href="/dashboard" data-testid="link-sidebar-dashboard-gen">
                    <LayoutDashboard className="h-4 w-4" />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={location === "/generate"}>
                  <Link href="/generate" data-testid="link-sidebar-generate-gen">
                    <Sparkles className="h-4 w-4" />
                    <span>Generate Docs</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link href="/" data-testid="link-sidebar-home-gen">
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

function GenerateContent() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [repoFiles, setRepoFiles] = useState<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [fileFilter, setFileFilter] = useState("");
  const [repoFetched, setRepoFetched] = useState(false);

  const form = useForm<GenerateFormValues>({
    resolver: zodResolver(generateFormSchema),
    defaultValues: {
      title: "",
      language: "",
      docType: "documentation",
      repoUrl: "",
    },
  });

  const fetchRepoMutation = useMutation({
    mutationFn: async (repoUrl: string) => {
      const res = await apiRequest("POST", "/api/repo/fetch", { repoUrl });
      return res.json();
    },
    onSuccess: (data: { tree: string[]; fileCount: number }) => {
      setRepoFiles(data.tree);
      setSelectedFiles(data.tree);
      setRepoFetched(true);
      toast({ title: `Found ${data.fileCount} source files in repository` });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to fetch repository",
        description: error.message,
        variant: "destructive",
      });
      setRepoFiles([]);
      setSelectedFiles([]);
      setRepoFetched(false);
    },
  });

  const generateMutation = useMutation({
    mutationFn: async (values: GenerateFormValues & { selectedFiles: string[] }) => {
      const res = await apiRequest("POST", "/api/documents/generate", {
        title: values.title,
        language: values.language,
        docType: values.docType,
        repoUrl: values.repoUrl,
        selectedFiles: values.selectedFiles,
      });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      toast({ title: "Documentation generated successfully" });
      setLocation(`/document/${data.id}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Generation failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (values: GenerateFormValues) => {
    if (!repoFetched || selectedFiles.length === 0) {
      toast({
        title: "No files selected",
        description: "Please fetch the repository and select files to document.",
        variant: "destructive",
      });
      return;
    }
    generateMutation.mutate({ ...values, selectedFiles });
  };

  const handleFetchRepo = () => {
    const repoUrl = form.getValues("repoUrl");
    if (!repoUrl) {
      toast({
        title: "URL required",
        description: "Please enter a GitHub repository URL first.",
        variant: "destructive",
      });
      return;
    }
    setRepoFetched(false);
    setRepoFiles([]);
    setSelectedFiles([]);
    fetchRepoMutation.mutate(repoUrl);
  };

  const toggleFile = (filePath: string) => {
    setSelectedFiles((prev) =>
      prev.includes(filePath)
        ? prev.filter((f) => f !== filePath)
        : [...prev, filePath]
    );
  };

  const selectAll = () => setSelectedFiles([...repoFiles]);
  const deselectAll = () => setSelectedFiles([]);

  const selectedDocType = form.watch("docType");

  const filteredFiles = fileFilter
    ? repoFiles.filter((f) => f.toLowerCase().includes(fileFilter.toLowerCase()))
    : repoFiles;

  const fileTree = buildFileTree(filteredFiles);
  const sortedDirs = Array.from(fileTree.keys()).sort();

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-4xl mx-auto p-6 sm:p-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-generate-title">Generate Documentation</h1>
          <p className="text-muted-foreground mt-1" data-testid="text-generate-subtitle">Connect a GitHub repository and generate comprehensive documentation</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <Card className="p-6 space-y-5">
                  <FormField
                    control={form.control}
                    name="repoUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>GitHub Repository URL</FormLabel>
                        <div className="flex gap-2">
                          <FormControl>
                            <Input
                              placeholder="https://github.com/owner/repository"
                              data-testid="input-repo-url"
                              {...field}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleFetchRepo();
                                }
                              }}
                            />
                          </FormControl>
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={handleFetchRepo}
                            disabled={fetchRepoMutation.isPending}
                            data-testid="button-fetch-repo"
                          >
                            {fetchRepoMutation.isPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <>
                                <Search className="h-4 w-4 mr-1" />
                                Fetch
                              </>
                            )}
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Public repositories only. Paste the full GitHub URL and click <strong>Fetch</strong> to load files.
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Document Title</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., User Authentication Module"
                            data-testid="input-title"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid sm:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="language"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Programming Language</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-language">
                                <SelectValue placeholder="Select language" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {languages.map((lang) => (
                                <SelectItem key={lang} value={lang.toLowerCase()} data-testid={`option-lang-${lang.toLowerCase()}`}>
                                  {lang}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="docType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Documentation Type</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-doctype">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {docTypes.map((dt) => (
                                <SelectItem key={dt.value} value={dt.value} data-testid={`option-doctype-${dt.value}`}>
                                  {dt.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {repoFetched && repoFiles.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <FolderTree className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm font-medium" data-testid="text-file-tree-heading">Repository Files</span>
                          <Badge variant="secondary" data-testid="text-selected-count">
                            {selectedFiles.length}/{repoFiles.length} selected
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button type="button" variant="ghost" size="sm" onClick={selectAll} data-testid="button-select-all">
                            <CheckSquare className="h-3.5 w-3.5 mr-1" />
                            All
                          </Button>
                          <Button type="button" variant="ghost" size="sm" onClick={deselectAll} data-testid="button-deselect-all">
                            <XSquare className="h-3.5 w-3.5 mr-1" />
                            None
                          </Button>
                        </div>
                      </div>

                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                        <Input
                          placeholder="Filter files..."
                          value={fileFilter}
                          onChange={(e) => setFileFilter(e.target.value)}
                          className="pl-9 text-sm"
                          data-testid="input-file-filter"
                        />
                      </div>

                      <div className="border rounded-md max-h-[300px] overflow-auto" data-testid="container-file-tree">
                        {sortedDirs.map((dir) => {
                          const files = fileTree.get(dir) || [];
                          if (files.length === 0) return null;
                          return (
                            <div key={dir || "__root__"}>
                              {dir && (
                                <div className="flex items-center gap-2 px-3 py-1.5 bg-muted/50 text-xs font-medium text-muted-foreground sticky top-0">
                                  <Folder className="h-3 w-3" />
                                  {dir}
                                </div>
                              )}
                              {files.map((filePath) => {
                                const fileName = filePath.split("/").pop() || filePath;
                                const isChecked = selectedFiles.includes(filePath);
                                return (
                                  <label
                                    key={filePath}
                                    className="flex items-center gap-2 px-3 py-1.5 hover-elevate cursor-pointer text-sm"
                                    data-testid={`checkbox-file-${filePath.replace(/\//g, "-")}`}
                                  >
                                    <Checkbox
                                      checked={isChecked}
                                      onCheckedChange={() => toggleFile(filePath)}
                                    />
                                    <File className="h-3 w-3 text-muted-foreground shrink-0" />
                                    <span className="truncate font-mono text-xs">{dir ? fileName : filePath}</span>
                                  </label>
                                );
                              })}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {repoFetched && repoFiles.length === 0 && !fetchRepoMutation.isPending && (
                    <div className="text-center py-8 text-muted-foreground" data-testid="text-no-files">
                      <FolderTree className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No source files found in this repository.</p>
                    </div>
                  )}

                  {!repoFetched && !fetchRepoMutation.isPending && (
                    <div className="flex items-center gap-3 p-4 rounded-md bg-muted/50 border border-dashed" data-testid="text-fetch-hint">
                      <SiGithub className="h-5 w-5 text-muted-foreground shrink-0" />
                      <p className="text-sm text-muted-foreground">
                        Enter a GitHub repository URL above and click <strong>Fetch</strong> to load the file tree. Then select which files to include in the documentation.
                      </p>
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={generateMutation.isPending || !repoFetched || selectedFiles.length === 0}
                    className="w-full"
                    size="lg"
                    data-testid="button-generate"
                  >
                    {generateMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Generating Documentation...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Generate Documentation
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </>
                    )}
                  </Button>
                </Card>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider" data-testid="text-doctypes-heading">Doc Types</h3>
                {docTypes.map((dt) => {
                  const isSelected = selectedDocType === dt.value;
                  return (
                    <Card
                      key={dt.value}
                      className={`p-4 cursor-pointer transition-colors ${
                        isSelected ? "border-primary bg-primary/5" : ""
                      } hover-elevate`}
                      onClick={() => form.setValue("docType", dt.value)}
                      data-testid={`card-doctype-select-${dt.value}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`flex items-center justify-center w-8 h-8 rounded-md shrink-0 ${
                          isSelected ? "bg-primary/15" : "bg-muted"
                        }`}>
                          <dt.icon className={`h-4 w-4 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                        </div>
                        <div>
                          <p className={`text-sm font-medium ${isSelected ? "text-primary" : ""}`} data-testid={`text-doctype-label-${dt.value}`}>{dt.label}</p>
                          <p className="text-xs text-muted-foreground mt-0.5" data-testid={`text-doctype-desc-${dt.value}`}>{dt.description}</p>
                        </div>
                      </div>
                    </Card>
                  );
                })}

                <Card className="p-4 bg-primary/5 border-primary/20 mt-6" data-testid="card-pro-tip">
                  <div className="flex items-start gap-3">
                    <SiGithub className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-medium" data-testid="text-pro-tip-title">How it works</p>
                      <p className="text-xs text-muted-foreground mt-1" data-testid="text-pro-tip-desc">
                        Enter a public GitHub repo URL, fetch the file tree, select which files to document, then generate. Works best with well-structured code.
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}

export default function Generate() {
  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <GenerateSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center justify-between gap-4 p-3 border-b bg-background shrink-0">
            <div className="flex items-center gap-3">
              <SidebarTrigger data-testid="button-sidebar-toggle-gen" />
              <div className="flex items-center gap-2">
                <Badge variant="secondary">
                  <GitBranch className="h-3 w-3 mr-1" />
                  Generator
                </Badge>
              </div>
            </div>
            <ThemeToggle />
          </header>
          <GenerateContent />
        </div>
      </div>
    </SidebarProvider>
  );
}
