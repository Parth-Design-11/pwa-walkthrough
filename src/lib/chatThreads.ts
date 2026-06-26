// Lightweight localStorage-backed thread storage for the Wisely chat.
// Threads are scoped to "this browser" — see chat-agent-ui-contract.

export type StoredMessage = {
  id: string;
  role: 'user' | 'agent';
  content: string;
  intent?: 'consent' | 'discovery' | 'chat';
  category?: string;
  offers?: unknown[];
};

export type ChatThread = {
  id: string;
  title: string;
  updatedAt: number;
  messages: StoredMessage[];
};

const KEY = 'wisely.chat.threads.v1';

function safeRead(): ChatThread[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ChatThread[]) : [];
  } catch {
    return [];
  }
}

function safeWrite(threads: ChatThread[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(threads));
  } catch {
    /* quota / private mode — ignore */
  }
}

export function listThreads(): ChatThread[] {
  return safeRead().sort((a, b) => b.updatedAt - a.updatedAt);
}

export function getThread(id: string): ChatThread | undefined {
  return safeRead().find((t) => t.id === id);
}

export function saveThread(thread: ChatThread) {
  const all = safeRead();
  const next = all.filter((t) => t.id !== thread.id);
  next.push(thread);
  safeWrite(next);
}

export function deleteThread(id: string) {
  safeWrite(safeRead().filter((t) => t.id !== id));
}

export function newThreadId(): string {
  return `t-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function deriveTitle(messages: StoredMessage[]): string {
  const firstUser = messages.find((m) => m.role === 'user' && m.content.trim());
  if (firstUser) return firstUser.content.slice(0, 48);
  return 'New chat';
}