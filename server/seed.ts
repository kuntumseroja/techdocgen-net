import { db } from "./db";
import { documents } from "@shared/schema";

const seedDocuments = [
  {
    title: "User Authentication Service",
    language: "typescript",
    docType: "documentation",
    status: "completed",
    sourceCode: `export class AuthService {
  private tokenStore: Map<string, TokenData> = new Map();
  
  async login(email: string, password: string): Promise<AuthResult> {
    const user = await this.userRepo.findByEmail(email);
    if (!user) throw new AuthError('Invalid credentials');
    
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new AuthError('Invalid credentials');
    
    const token = this.generateToken(user);
    this.tokenStore.set(token, { userId: user.id, expiresAt: Date.now() + 3600000 });
    
    return { token, user: this.sanitizeUser(user) };
  }
  
  async validateToken(token: string): Promise<User | null> {
    const data = this.tokenStore.get(token);
    if (!data || data.expiresAt < Date.now()) return null;
    return this.userRepo.findById(data.userId);
  }
  
  async logout(token: string): Promise<void> {
    this.tokenStore.delete(token);
  }
}`,
    generatedDoc: `# AuthService API Documentation

## Overview
The \`AuthService\` class provides a complete authentication system with token-based session management. It handles user login, token validation, and logout operations.

## Class: AuthService

### Properties
- \`tokenStore\` - Internal Map storing active session tokens with associated user data and expiration timestamps.

---

## Methods

### \`login(email: string, password: string): Promise<AuthResult>\`
Authenticates a user with email and password credentials.

**Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| \`email\` | \`string\` | User's email address |
| \`password\` | \`string\` | Plain text password to validate |

**Returns:** \`Promise<AuthResult>\` - Object containing the session token and sanitized user data.

**Throws:** \`AuthError\` - When credentials are invalid (wrong email or password).

**Example:**
\`\`\`typescript
const auth = new AuthService();
const result = await auth.login('user@example.com', 'password123');
console.log(result.token); // "eyJhbG..."
\`\`\`

---

### \`validateToken(token: string): Promise<User | null>\`
Validates an existing session token and returns the associated user.

**Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| \`token\` | \`string\` | Session token to validate |

**Returns:** \`Promise<User | null>\` - The user object if token is valid, \`null\` if expired or invalid.

---

### \`logout(token: string): Promise<void>\`
Invalidates a session token, effectively logging the user out.

**Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| \`token\` | \`string\` | Session token to invalidate |

**Returns:** \`Promise<void>\`

---

## Security Considerations
- Passwords are compared using bcrypt hashing
- Tokens expire after 1 hour (3,600,000ms)
- User data is sanitized before being returned to the client`,
  },
  {
    title: "React Data Fetching Hook",
    language: "typescript",
    docType: "documentation",
    status: "completed",
    sourceCode: `export function useApi<T>(
  url: string,
  options?: { enabled?: boolean; refetchInterval?: number }
) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (options?.enabled === false) return;
    
    let cancelled = false;
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await fetch(url);
        if (!res.ok) throw new Error(res.statusText);
        const json = await res.json();
        if (!cancelled) setData(json);
      } catch (err) {
        if (!cancelled) setError(err as Error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();
    const interval = options?.refetchInterval 
      ? setInterval(fetchData, options.refetchInterval)
      : null;

    return () => {
      cancelled = true;
      if (interval) clearInterval(interval);
    };
  }, [url, options?.enabled, options?.refetchInterval]);

  return { data, error, loading };
}`,
    generatedDoc: `# useApi Hook Documentation

## Overview
A generic React hook for data fetching with built-in loading and error state management. Supports conditional fetching and automatic refetching at configurable intervals.

## Signature
\`\`\`typescript
function useApi<T>(
  url: string,
  options?: { enabled?: boolean; refetchInterval?: number }
): { data: T | null; error: Error | null; loading: boolean }
\`\`\`

## Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| \`url\` | \`string\` | required | The API endpoint URL to fetch data from |
| \`options.enabled\` | \`boolean\` | \`true\` | Controls whether the fetch should execute |
| \`options.refetchInterval\` | \`number\` | \`undefined\` | Interval in ms for automatic refetching |

## Return Value
| Property | Type | Description |
|----------|------|-------------|
| \`data\` | \`T \\| null\` | The fetched data, typed with the generic parameter |
| \`error\` | \`Error \\| null\` | Error object if the fetch failed |
| \`loading\` | \`boolean\` | Whether a fetch is in progress |

## Usage Examples

### Basic Usage
\`\`\`tsx
function UserProfile({ userId }: { userId: string }) {
  const { data, loading, error } = useApi<User>(\`/api/users/\${userId}\`);
  
  if (loading) return <Spinner />;
  if (error) return <ErrorMessage error={error} />;
  return <div>{data?.name}</div>;
}
\`\`\`

### Conditional Fetching
\`\`\`tsx
const { data } = useApi<Settings>('/api/settings', { 
  enabled: isLoggedIn 
});
\`\`\`

### Auto-Refresh
\`\`\`tsx
const { data } = useApi<Notifications>('/api/notifications', {
  refetchInterval: 30000 // refresh every 30 seconds
});
\`\`\`

## Implementation Details
- Uses cleanup function to prevent state updates on unmounted components
- Automatically handles race conditions with the \`cancelled\` flag
- Cleans up intervals on unmount or dependency changes`,
  },
  {
    title: "Express Rate Limiter Middleware",
    language: "javascript",
    docType: "guide",
    status: "completed",
    sourceCode: `class RateLimiter {
  constructor(windowMs = 60000, maxRequests = 100) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
    this.clients = new Map();
  }

  getKey(req) {
    return req.ip || req.headers['x-forwarded-for'] || 'unknown';
  }

  isRateLimited(key) {
    const now = Date.now();
    const client = this.clients.get(key);
    
    if (!client || now - client.windowStart > this.windowMs) {
      this.clients.set(key, { windowStart: now, count: 1 });
      return false;
    }
    
    client.count++;
    return client.count > this.maxRequests;
  }

  middleware() {
    return (req, res, next) => {
      const key = this.getKey(req);
      if (this.isRateLimited(key)) {
        return res.status(429).json({ error: 'Too many requests' });
      }
      next();
    };
  }
}`,
    generatedDoc: `# Rate Limiter Technical Guide

## Architecture Overview
The RateLimiter class implements a sliding window rate limiting pattern using an in-memory Map data structure. It tracks request counts per client IP within configurable time windows.

## Design Pattern
This implementation uses the **Fixed Window Counter** pattern, one of the simplest rate limiting strategies. Each client gets a fresh window of allowed requests that resets after the window duration expires.

## Data Flow

1. **Request arrives** at the middleware
2. **Client key extracted** from IP address or X-Forwarded-For header
3. **Window check** - Is there an existing window for this client?
   - No existing window: Create new window, allow request
   - Window expired: Reset window, allow request
   - Window active: Increment counter
4. **Limit check** - Has the client exceeded the max requests?
   - Under limit: Pass to next middleware
   - Over limit: Return 429 Too Many Requests

## Key Components

### Constructor
Initializes the rate limiter with configurable parameters:
- \`windowMs\` (default: 60000) - Time window in milliseconds
- \`maxRequests\` (default: 100) - Maximum requests per window

### Client Store
Uses a JavaScript Map for O(1) lookups. Each entry contains:
- \`windowStart\` - Timestamp when the current window began
- \`count\` - Number of requests in the current window

## How to Extend

### Adding Redis Support
Replace the in-memory Map with a Redis client for distributed rate limiting across multiple server instances.

### Custom Key Extraction
Override the \`getKey\` method to rate limit by API key, user ID, or other identifiers.

## Performance Considerations
- **Memory:** Each unique client IP stores approximately 24 bytes
- **Time complexity:** O(1) for both lookup and insertion
- **Cleanup:** Consider adding periodic cleanup of expired entries to prevent memory leaks in long-running processes`,
  },
  {
    title: "Python Data Pipeline",
    language: "python",
    docType: "readme",
    status: "completed",
    sourceCode: `import pandas as pd
from typing import List, Optional, Callable

class DataPipeline:
    def __init__(self, name: str):
        self.name = name
        self.steps: List[Callable] = []
        self.logs: List[str] = []
    
    def add_step(self, fn: Callable, description: str = "") -> 'DataPipeline':
        self.steps.append(fn)
        self.logs.append(f"Added step: {description or fn.__name__}")
        return self
    
    def run(self, df: pd.DataFrame) -> pd.DataFrame:
        self.logs.append(f"Starting pipeline '{self.name}' with {len(df)} rows")
        for i, step in enumerate(self.steps):
            df = step(df)
            self.logs.append(f"Step {i+1} completed: {len(df)} rows remaining")
        self.logs.append(f"Pipeline complete: {len(df)} rows")
        return df
    
    def get_logs(self) -> List[str]:
        return self.logs.copy()`,
    generatedDoc: `# DataPipeline

A lightweight, chainable data processing pipeline built on top of Pandas DataFrames.

## Features
- Chainable API for building multi-step data transformations
- Built-in logging for every pipeline step
- Type-safe with Python type hints
- Minimal dependencies (just Pandas)

## Installation
\`\`\`bash
pip install pandas
\`\`\`

## Usage

### Basic Pipeline
\`\`\`python
from pipeline import DataPipeline
import pandas as pd

# Create pipeline
pipeline = DataPipeline("clean_users")

# Add processing steps
pipeline.add_step(
    lambda df: df.dropna(subset=['email']),
    "Remove rows without email"
).add_step(
    lambda df: df[df['age'] >= 18],
    "Filter adults only"
).add_step(
    lambda df: df.drop_duplicates(subset=['email']),
    "Remove duplicate emails"
)

# Run the pipeline
df = pd.read_csv("users.csv")
result = pipeline.run(df)

# Check logs
for log in pipeline.get_logs():
    print(log)
\`\`\`

### Output
\`\`\`
Starting pipeline 'clean_users' with 10000 rows
Step 1 completed: 9523 rows remaining
Step 2 completed: 8741 rows remaining
Step 3 completed: 8502 rows remaining
Pipeline complete: 8502 rows
\`\`\`

## API Reference

### \`DataPipeline(name: str)\`
Creates a new pipeline instance with the given name.

### \`.add_step(fn, description="")\`
Adds a transformation step. Returns self for chaining.

### \`.run(df)\`
Executes all steps sequentially on the DataFrame.

### \`.get_logs()\`
Returns a copy of the execution log.

## Configuration
No configuration required. Simply instantiate and start adding steps.

## Contributing
Contributions welcome. Please open an issue first to discuss proposed changes.`,
  },
];

export async function seedDatabase() {
  try {
    const existing = await db.select().from(documents);
    if (existing.length > 0) {
      console.log("Database already has data, skipping seed");
      return;
    }

    for (const doc of seedDocuments) {
      await db.insert(documents).values(doc);
    }
    console.log(`Seeded ${seedDocuments.length} documents`);
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}
