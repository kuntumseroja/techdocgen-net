import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertDocumentSchema } from "@shared/schema";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const SOURCE_EXTENSIONS = new Set([
  ".js", ".jsx", ".ts", ".tsx", ".py", ".java", ".go", ".rs",
  ".cpp", ".cc", ".c", ".h", ".hpp", ".cs", ".rb", ".php",
  ".swift", ".kt", ".kts", ".scala", ".sh", ".bash",
  ".vue", ".svelte", ".html", ".css", ".scss", ".sass",
  ".sql", ".graphql", ".gql", ".proto", ".yaml", ".yml",
  ".json", ".toml", ".xml", ".md", ".txt", ".env",
  ".dockerfile", ".makefile",
]);

const IGNORE_DIRS = new Set([
  "node_modules", ".git", "dist", "build", "__pycache__",
  ".next", ".nuxt", "vendor", "target", "bin", "obj",
  ".idea", ".vscode", "coverage", ".cache",
]);

function isSourceFile(path: string): boolean {
  const lower = path.toLowerCase();
  const ext = "." + lower.split(".").pop();
  const basename = lower.split("/").pop() || "";
  if (basename === "dockerfile" || basename === "makefile" || basename === "rakefile" || basename === "gemfile") return true;
  return SOURCE_EXTENSIONS.has(ext);
}

function isIgnoredPath(path: string): boolean {
  const parts = path.split("/");
  return parts.some((p) => IGNORE_DIRS.has(p));
}

interface GitHubTreeItem {
  path: string;
  type: string;
  size?: number;
  url?: string;
  sha: string;
}

function parseGitHubUrl(url: string): { owner: string; repo: string; branch?: string; path?: string } | null {
  try {
    const cleaned = url.replace(/\.git$/, "").replace(/\/$/, "");
    const urlObj = new URL(cleaned);
    if (!urlObj.hostname.includes("github.com")) return null;

    const parts = urlObj.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;

    const owner = parts[0];
    const repo = parts[1];
    let branch: string | undefined;
    let path: string | undefined;

    if (parts.length > 3 && (parts[2] === "tree" || parts[2] === "blob")) {
      branch = parts[3];
      if (parts.length > 4) {
        path = parts.slice(4).join("/");
      }
    }

    return { owner, repo, branch, path };
  } catch {
    return null;
  }
}

async function fetchGitHubRepoFiles(
  repoUrl: string,
  selectedFiles?: string[]
): Promise<{ files: { path: string; content: string }[]; tree: string[] }> {
  const parsed = parseGitHubUrl(repoUrl);
  if (!parsed) {
    throw new Error("Invalid GitHub repository URL. Please provide a valid GitHub URL (e.g., https://github.com/owner/repo)");
  }

  const { owner, repo, branch } = parsed;

  const branchToUse = branch || "main";
  const treeUrl = `https://api.github.com/repos/${owner}/${repo}/git/trees/${branchToUse}?recursive=1`;

  const treeRes = await fetch(treeUrl, {
    headers: {
      Accept: "application/vnd.github.v3+json",
      "User-Agent": "TechDocGen-AI",
    },
  });

  if (!treeRes.ok) {
    if (treeRes.status === 404) {
      if (branchToUse === "main") {
        const masterUrl = `https://api.github.com/repos/${owner}/${repo}/git/trees/master?recursive=1`;
        const masterRes = await fetch(masterUrl, {
          headers: {
            Accept: "application/vnd.github.v3+json",
            "User-Agent": "TechDocGen-AI",
          },
        });
        if (!masterRes.ok) {
          throw new Error(`Repository not found or not accessible. Make sure it's a public repository.`);
        }
        const masterData = await masterRes.json();
        return processTree(owner, repo, masterData.tree, parsed.path, selectedFiles);
      }
      throw new Error(`Repository or branch not found. Make sure the URL is correct and the repo is public.`);
    }
    throw new Error(`Failed to fetch repository: ${treeRes.statusText}`);
  }

  const treeData = await treeRes.json();
  return processTree(owner, repo, treeData.tree, parsed.path, selectedFiles);
}

async function processTree(
  owner: string,
  repo: string,
  tree: GitHubTreeItem[],
  subPath?: string,
  selectedFiles?: string[]
): Promise<{ files: { path: string; content: string }[]; tree: string[] }> {
  let sourceFiles = tree.filter(
    (item: GitHubTreeItem) =>
      item.type === "blob" &&
      isSourceFile(item.path) &&
      !isIgnoredPath(item.path) &&
      (!item.size || item.size < 100000)
  );

  if (subPath) {
    sourceFiles = sourceFiles.filter((f) => f.path.startsWith(subPath));
  }

  const allPaths = sourceFiles.map((f) => f.path);

  if (selectedFiles && selectedFiles.length > 0) {
    sourceFiles = sourceFiles.filter((f) => selectedFiles.includes(f.path));
  }

  const filesToFetch = sourceFiles.slice(0, 20);

  const fileContents = await Promise.all(
    filesToFetch.map(async (file) => {
      try {
        const contentUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${file.path}`;
        const res = await fetch(contentUrl, {
          headers: {
            Accept: "application/vnd.github.v3+json",
            "User-Agent": "TechDocGen-AI",
          },
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (data.encoding === "base64" && data.content) {
          const content = Buffer.from(data.content, "base64").toString("utf-8");
          return { path: file.path, content };
        }
        return null;
      } catch {
        return null;
      }
    })
  );

  return {
    files: fileContents.filter((f): f is { path: string; content: string } => f !== null),
    tree: allPaths,
  };
}

function getSystemPrompt(docType: string, language: string): string {
  const base = `You are an expert technical documentation writer. Generate comprehensive, well-structured documentation in Markdown format for the provided ${language} source code.`;

  switch (docType) {
    case "readme":
      return `${base}

Generate a professional README.md file that includes:
- Project title and description
- Features list
- Installation instructions
- Usage examples with code snippets
- API reference if applicable
- Configuration options
- Contributing guidelines placeholder

Use proper Markdown formatting with headers, code blocks, lists, and tables where appropriate.`;

    case "comments":
      return `${base}

Generate comprehensive inline documentation:
- Add JSDoc/docstring style comments for every function, class, and method
- Include @param, @returns, @throws, @example annotations
- Add brief descriptions for complex logic blocks
- Document type information for parameters and return values
- Include usage examples in the comments

Return the original code with added documentation comments.`;

    case "guide":
      return `${base}

Generate a detailed technical guide that includes:
- Architecture overview
- Design patterns used
- Data flow explanation
- Key components and their responsibilities
- How to extend or modify the code
- Performance considerations
- Security considerations if applicable
- Troubleshooting common issues

Use proper Markdown formatting with headers, diagrams described in text, code examples, and tables where appropriate.`;

    default:
      return `${base}

Generate comprehensive API documentation that includes:
- Overview and purpose
- Function/method signatures with full type information
- Parameter descriptions with types and constraints
- Return value descriptions
- Usage examples with code snippets
- Error handling information
- Related functions or classes

Use proper Markdown formatting with headers, code blocks, lists, and tables where appropriate.`;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/documents", async (req, res) => {
    try {
      const docs = await storage.getDocuments();
      res.json(docs);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ error: "Failed to fetch documents" });
    }
  });

  app.get("/api/documents/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const doc = await storage.getDocument(id);
      if (!doc) {
        return res.status(404).json({ error: "Document not found" });
      }
      res.json(doc);
    } catch (error) {
      console.error("Error fetching document:", error);
      res.status(500).json({ error: "Failed to fetch document" });
    }
  });

  app.post("/api/repo/fetch", async (req, res) => {
    try {
      const { repoUrl } = req.body;
      if (!repoUrl || typeof repoUrl !== "string") {
        return res.status(400).json({ error: "Repository URL is required" });
      }

      const result = await fetchGitHubRepoFiles(repoUrl);
      res.json({ tree: result.tree, fileCount: result.tree.length });
    } catch (error: any) {
      console.error("Error fetching repo:", error);
      res.status(400).json({ error: error.message || "Failed to fetch repository" });
    }
  });

  app.post("/api/documents/generate", async (req, res) => {
    try {
      const { title, language, docType, repoUrl, selectedFiles } = req.body;

      if (!title || !language) {
        return res.status(400).json({ error: "Title and language are required" });
      }

      let sourceCode = "";

      if (repoUrl) {
        const result = await fetchGitHubRepoFiles(repoUrl, selectedFiles);
        if (result.files.length === 0) {
          return res.status(400).json({ error: "No source files found in the repository. Make sure it contains code files." });
        }
        sourceCode = result.files
          .map((f) => `// === ${f.path} ===\n${f.content}`)
          .join("\n\n");
      } else {
        return res.status(400).json({ error: "Repository URL is required" });
      }

      const doc = await storage.createDocument({
        title,
        language,
        sourceCode,
        docType: docType || "documentation",
        repoUrl: repoUrl || null,
      });

      await storage.updateDocument(doc.id, { status: "generating" });

      try {
        const systemPrompt = getSystemPrompt(docType || "documentation", language);
        const truncatedCode = sourceCode.length > 30000 ? sourceCode.slice(0, 30000) + "\n\n// ... (truncated for length)" : sourceCode;

        const messages = [
          { role: "system" as const, content: systemPrompt },
          {
            role: "user" as const,
            content: `Generate documentation for the following ${language} code from a Git repository:\n\n${truncatedCode}`,
          },
        ];

        let generatedDoc: string | null = null;
        const models = ["gpt-5-mini", "gpt-5-mini", "gpt-5-nano"];
        for (let attempt = 0; attempt < models.length; attempt++) {
          try {
            console.log(`AI generation attempt ${attempt + 1} with model ${models[attempt]}...`);
            const completion = await openai.chat.completions.create({
              model: models[attempt],
              messages,
              max_completion_tokens: 8192,
            });
            const content = completion.choices[0]?.message?.content;
            console.log(`AI response: contentLength=${content?.length ?? 0}, finishReason=${completion.choices[0]?.finish_reason}`);
            if (content && content.length > 10) {
              generatedDoc = content;
              break;
            }
            console.log(`Attempt ${attempt + 1} returned empty content, retrying...`);
          } catch (retryError: any) {
            console.error(`Attempt ${attempt + 1} failed:`, retryError.message);
            if (attempt === models.length - 1) throw retryError;
          }
          await new Promise(r => setTimeout(r, 1000));
        }

        if (!generatedDoc) {
          throw new Error("AI returned empty content after all retries");
        }

        const updated = await storage.updateDocument(doc.id, {
          generatedDoc,
          status: "completed",
        });

        res.json(updated);
      } catch (aiError) {
        console.error("AI generation error:", aiError);
        await storage.updateDocument(doc.id, { status: "failed" });
        res.status(500).json({ error: "AI documentation generation failed" });
      }
    } catch (error: any) {
      console.error("Error generating document:", error);
      res.status(500).json({ error: error.message || "Failed to generate document" });
    }
  });

  app.delete("/api/documents/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteDocument(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ error: "Failed to delete document" });
    }
  });

  return httpServer;
}
