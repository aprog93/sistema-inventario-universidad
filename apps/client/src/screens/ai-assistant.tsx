'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  SendHorizontal,
  Plus,
  MessageSquare,
  Trash2,
  Download,
  Bot,
  User,
  AlertTriangle,
  RefreshCw,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { toast } from 'sonner';

// ── Types ──────────────────────────────────────────────────────────────────

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isThinking?: boolean;
}

interface Conversation {
  id: string;
  title: string;
  timestamp: string;
  messageCount: number;
}

type ScreenState = 'loading' | 'success' | 'error' | 'empty';

// ── Mock Data ──────────────────────────────────────────────────────────────

const MOCK_CONVERSATIONS: Conversation[] = [
  { id: '1', title: 'Getting started with the API', timestamp: '2 hours ago', messageCount: 8 },
  { id: '2', title: 'Database optimization strategies', timestamp: '5 hours ago', messageCount: 12 },
  { id: '3', title: 'React performance tips', timestamp: 'Yesterday', messageCount: 6 },
  { id: '4', title: 'Docker deployment guide', timestamp: '2 days ago', messageCount: 15 },
  { id: '5', title: 'TypeScript generics explained', timestamp: '3 days ago', messageCount: 9 },
  { id: '6', title: 'Authentication best practices', timestamp: '1 week ago', messageCount: 11 },
];

const MOCK_MESSAGES: Message[] = [
  {
    id: 'm1',
    role: 'user',
    content: 'Can you help me understand how to optimize database queries in a large-scale application?',
    timestamp: new Date(Date.now() - 300000),
  },
  {
    id: 'm2',
    role: 'assistant',
    content:
      'Absolutely! Database query optimization is crucial for application performance. Here are the key strategies:\n\n**1. Indexing Strategy**\n- Create indexes on columns frequently used in WHERE, JOIN, and ORDER BY clauses\n- Use composite indexes for multi-column queries\n- Monitor and remove unused indexes\n\n**2. Query Optimization**\n- Use EXPLAIN to analyze query execution plans\n- Avoid SELECT * — fetch only needed columns\n- Use pagination for large result sets\n\n**3. Connection Pooling**\n- Reuse database connections instead of creating new ones\n- Configure appropriate pool sizes based on your load\n\nWould you like me to dive deeper into any of these areas?',
    timestamp: new Date(Date.now() - 290000),
  },
  {
    id: 'm3',
    role: 'user',
    content: 'Tell me more about indexing strategies. How do I decide which columns to index?',
    timestamp: new Date(Date.now() - 240000),
  },
  {
    id: 'm4',
    role: 'assistant',
    content:
      "Great question! Here's a systematic approach to deciding which columns to index:\n\n**High-Priority Candidates:**\n- Primary key columns (usually auto-indexed)\n- Foreign key columns (critical for JOIN performance)\n- Columns used frequently in WHERE clauses\n- Columns used in ORDER BY or GROUP BY operations\n\n**Analyzing Query Patterns:**\n```sql\n-- Use this to find slow queries\nSELECT * FROM pg_stat_statements\nORDER BY mean_exec_time DESC LIMIT 10;\n```\n\n**Index Types to Consider:**\n- **B-tree**: Default for most databases, great for range queries\n- **Hash**: Ideal for exact match lookups\n- **Full-text**: For text search operations\n- **Partial**: Index a subset of rows to save space\n\n**Common Mistakes to Avoid:**\n- Over-indexing (slows down writes)\n- Not analyzing query patterns first\n- Ignoring index maintenance",
    timestamp: new Date(Date.now() - 230000),
  },
  {
    id: 'm5',
    role: 'user',
    content: 'This is really helpful! What about connection pooling best practices?',
    timestamp: new Date(Date.now() - 180000),
  },
  {
    id: 'm6',
    role: 'assistant',
    content:
      'Connection pooling is essential for performance. Here are the key best practices:\n\n**Pool Sizing:**\n- A good starting formula: `connections = ((core_count * 2) + effective_spindle_count)`\n- For most web apps: 10-30 connections per pool\n- Monitor and adjust based on your application metrics\n\n**Configuration Tips:**\n- Set appropriate timeouts (idle, connection, query)\n- Enable connection health checks\n- Configure max lifetime to prevent stale connections\n\n**Popular Libraries:**\n- Node.js: `pg-pool`, `sequelize`\n- Python: `SQLAlchemy`, `psycopg2.pool`\n- Go: Built-in `database/sql` has connection pooling\n\nWould you like a code example for setting up connection pooling in your stack?',
    timestamp: new Date(Date.now() - 170000),
  },
];

// ── Sub-components ─────────────────────────────────────────────────────────

function ThinkingIndicator() {
  return (
    <div className="flex items-center gap-1 px-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="inline-block h-2 w-2 rounded-full bg-ds-accent/60"
          style={{
            animation: `thinkingBounce 1.4s ease-in-out ${i * 0.16}s infinite`,
          }}
        />
      ))}
      <style>{`
        @keyframes thinkingBounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

function ConversationSkeleton() {
  return (
    <div className="space-y-2 p-3">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-center gap-3 rounded-lg p-2">
          <Skeleton className="h-8 w-8 rounded-full shrink-0" />
          <div className="space-y-1.5 flex-1 min-w-0">
            <Skeleton className="h-3.5 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ChatSkeleton() {
  return (
    <div className="flex-1 space-y-4 p-4">
      <Skeleton className="h-12 w-2/3" />
      <div className="flex justify-start gap-3">
        <Skeleton className="h-8 w-8 rounded-full shrink-0" />
        <Skeleton className="h-24 w-2/3 rounded-lg" />
      </div>
      <div className="flex justify-end gap-3">
        <Skeleton className="h-16 w-1/2 rounded-lg" />
        <Skeleton className="h-8 w-8 rounded-full shrink-0" />
      </div>
      <div className="flex justify-start gap-3">
        <Skeleton className="h-8 w-8 rounded-full shrink-0" />
        <Skeleton className="h-32 w-3/4 rounded-lg" />
      </div>
    </div>
  );
}

function EmptyStateChat() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-ds-primary/10 to-ds-accent/10">
        <Sparkles className="h-10 w-10 text-ds-accent" />
      </div>
      <h3 className="mb-2 text-xl font-bold text-ds-text">Start a Conversation</h3>
      <p className="mb-8 max-w-md text-sm text-ds-text-secondary leading-relaxed">
        Ask me anything about development, architecture, debugging, or any technical topic.
        I&apos;m here to help!
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg w-full">
        {[
          'Explain microservices architecture',
          'Help me debug a TypeScript error',
          'Best practices for REST APIs',
          'Optimize React rendering performance',
        ].map((suggestion) => (
          <button
            key={suggestion}
            className="rounded-lg border border-ds-border bg-white px-4 py-3 text-left text-sm text-ds-text-secondary transition-all hover:border-ds-accent/30 hover:bg-ds-accent/5 hover:text-ds-text"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}

function ErrorStateChat({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-ds-danger/10">
        <AlertTriangle className="h-8 w-8 text-ds-danger" />
      </div>
      <h3 className="mb-2 text-lg font-semibold text-ds-text">Failed to send message</h3>
      <p className="mb-6 max-w-md text-sm text-ds-text-secondary">{message}</p>
      <Button variant="outline" onClick={onRetry} className="gap-2">
        <RefreshCw className="h-4 w-4" />
        Retry
      </Button>
    </div>
  );
}

function EmptyConversationList() {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-8 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-ds-secondary">
        <MessageSquare className="h-6 w-6 text-ds-text-muted" />
      </div>
      <p className="text-sm font-medium text-ds-text-secondary">No conversations yet</p>
      <p className="text-xs text-ds-text-muted mt-1">Start your first chat to begin</p>
    </div>
  );
}

// ── Message Bubble ─────────────────────────────────────────────────────────

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <Avatar className="h-8 w-8 shrink-0 mt-1">
        <AvatarFallback
          className={
            isUser
              ? 'bg-ds-primary text-white text-xs font-semibold'
              : 'bg-ds-accent/10 text-ds-accent text-xs font-semibold'
          }
        >
          {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
        </AvatarFallback>
      </Avatar>

      {/* Message Content */}
      <div
        className={`max-w-[75%] sm:max-w-[70%] ${
          isUser ? 'items-end' : 'items-start'
        } flex flex-col`}
      >
        <div
          className={`rounded-lg px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
            isUser
              ? 'bg-ds-accent text-white rounded-br-sm'
              : 'bg-white border border-ds-border text-ds-text rounded-bl-sm'
          }`}
        >
          {message.isThinking ? (
            <div className="flex items-center gap-2 text-ds-text-secondary">
              <span className="text-sm">Thinking</span>
              <ThinkingIndicator />
            </div>
          ) : (
            message.content
          )}
        </div>
        <span className="mt-1 px-1 text-[11px] text-ds-text-muted">
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
}

// ── Main AI Assistant Screen ───────────────────────────────────────────────

export function AIAssistantScreen() {
  const [screenState, setScreenState] = useState<ScreenState>('loading');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [sendError, setSendError] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Simulate initial loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setConversations(MOCK_CONVERSATIONS);
      setActiveConversationId('1');
      setMessages(MOCK_MESSAGES);
      setScreenState('success');
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleSend = useCallback(() => {
    const trimmed = inputValue.trim();
    if (!trimmed || isTyping) return;

    setSendError(false);

    const userMessage: Message = {
      id: `m-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate assistant thinking
    const thinkTimeout = setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `m-thinking-${Date.now()}`,
          role: 'assistant',
          content: '',
          timestamp: new Date(),
          isThinking: true,
        },
      ]);

      // Simulate auto-reply after 1s
      const replyTimeout = setTimeout(() => {
        setMessages((prev) => {
          const withoutThinking = prev.filter((m) => !m.isThinking);
          const reply: Message = {
            id: `m-reply-${Date.now()}`,
            role: 'assistant',
            content: getAutoReply(trimmed),
            timestamp: new Date(),
          };
          return [...withoutThinking, reply];
        });
        setIsTyping(false);
        toast.success('Response generated');
      }, 1500);

      return () => clearTimeout(replyTimeout);
    }, 500);

    return () => clearTimeout(thinkTimeout);
  }, [inputValue, isTyping]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  const handleNewChat = useCallback(() => {
    const newId = Date.now().toString();
    const newConversation: Conversation = {
      id: newId,
      title: 'New Conversation',
      timestamp: 'Just now',
      messageCount: 0,
    };
    setConversations((prev) => [newConversation, ...prev]);
    setActiveConversationId(newId);
    setMessages([]);
    setSendError(false);
    toast.info('New conversation created');
  }, []);

  const handleClearChat = useCallback(() => {
    setMessages([]);
    setClearDialogOpen(false);
    toast.success('Chat cleared');
  }, []);

  const handleExportChat = useCallback(() => {
    if (messages.length === 0) {
      toast.error('No messages to export');
      return;
    }
    const content = messages
      .map((m) => `[${m.role === 'user' ? 'You' : 'Assistant'}] ${m.content}`)
      .join('\n\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-export-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Chat exported successfully');
  }, [messages]);

  const handleSelectConversation = useCallback((id: string) => {
    setActiveConversationId(id);
    setMessages(MOCK_MESSAGES);
    setSendError(false);
    // On mobile, close sidebar after selection
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  }, []);

  const activeConversation = conversations.find((c) => c.id === activeConversationId);

  return (
    <div className="flex h-[calc(100vh-7rem)] bg-ds-secondary overflow-hidden rounded-lg">
      {/* ── Sidebar: Conversation List ── */}
      <div
        className={`${
          sidebarOpen ? 'w-72' : 'w-0'
        } transition-all duration-300 ease-in-out border-r border-ds-border bg-white flex flex-col overflow-hidden shrink-0`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-4 border-b border-ds-border shrink-0">
          <h2 className="text-lg font-semibold text-ds-text truncate">Chats</h2>
          <Button
            size="sm"
            onClick={handleNewChat}
            className="gap-1.5 bg-ds-primary hover:bg-ds-primary-light text-white shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New</span>
          </Button>
        </div>

        {/* Conversation List */}
        {screenState === 'loading' ? (
          <ConversationSkeleton />
        ) : conversations.length === 0 ? (
          <EmptyConversationList />
        ) : (
          <ScrollArea className="flex-1 custom-scrollbar">
            <div className="p-2 space-y-1">
              {conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => handleSelectConversation(conv.id)}
                  className={`w-full flex flex-col gap-1 rounded-lg px-3 py-2.5 text-left transition-colors ${
                    activeConversationId === conv.id
                      ? 'bg-ds-accent/10 border border-ds-accent/20'
                      : 'hover:bg-ds-secondary border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <MessageSquare
                      className={`h-4 w-4 shrink-0 ${
                        activeConversationId === conv.id
                          ? 'text-ds-accent'
                          : 'text-ds-text-muted'
                      }`}
                    />
                    <span
                      className={`text-sm truncate font-medium ${
                        activeConversationId === conv.id
                          ? 'text-ds-accent'
                          : 'text-ds-text'
                      }`}
                    >
                      {conv.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 pl-6">
                    <span className="text-[11px] text-ds-text-muted">{conv.timestamp}</span>
                    <Badge
                      variant="secondary"
                      className="h-4 text-[10px] px-1.5 bg-ds-secondary text-ds-text-muted"
                    >
                      {conv.messageCount}
                    </Badge>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>

      {/* ── Main Chat Area ── */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Chat Header */}
        <div className="flex items-center justify-between border-b border-ds-border bg-white px-4 py-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="shrink-0 text-ds-text-secondary hover:text-ds-text"
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-5 w-5" />
              ) : (
                <PanelLeftOpen className="h-5 w-5" />
              )}
            </Button>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-ds-text truncate">
                {activeConversation?.title || 'Select a conversation'}
              </h2>
              <p className="text-xs text-ds-text-muted">
                {messages.length > 0
                  ? `${messages.length} messages`
                  : 'No messages yet'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button
              size="sm"
              variant="ghost"
              onClick={handleExportChat}
              disabled={messages.length === 0}
              className="gap-1.5 text-ds-text-secondary hover:text-ds-text"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export</span>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => messages.length > 0 && setClearDialogOpen(true)}
              disabled={messages.length === 0}
              className="gap-1.5 text-ds-danger hover:text-ds-danger hover:bg-ds-danger/10"
            >
              <Trash2 className="h-4 w-4" />
              <span className="hidden sm:inline">Clear</span>
            </Button>
          </div>
        </div>

        {/* Chat Content */}
        {screenState === 'loading' ? (
          <ChatSkeleton />
        ) : sendError ? (
          <ErrorStateChat
            message="There was an error sending your message. Please check your connection and try again."
            onRetry={() => {
              setSendError(false);
              toast.info('Retrying...');
            }}
          />
        ) : messages.length === 0 ? (
          <EmptyStateChat />
        ) : (
          <ScrollArea className="flex-1 custom-scrollbar">
            <div className="mx-auto max-w-3xl space-y-6 p-4 sm:p-6">
              {messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>
        )}

        {/* Input Area */}
        <div className="border-t border-ds-border bg-white p-4 shrink-0">
          <div className="mx-auto max-w-3xl">
            <div className="flex items-end gap-3">
              <div className="relative flex-1">
                <Textarea
                  ref={textareaRef}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask anything..."
                  rows={1}
                  className="min-h-[44px] max-h-[200px] resize-none border-ds-border pr-4 py-3 text-sm leading-relaxed"
                  disabled={screenState !== 'success' || isTyping}
                />
              </div>
              <Button
                size="icon"
                onClick={handleSend}
                disabled={!inputValue.trim() || isTyping || screenState !== 'success'}
                className="h-11 w-11 shrink-0 rounded-lg bg-ds-accent hover:bg-ds-accent-dark text-white disabled:opacity-40"
              >
                <SendHorizontal className="h-5 w-5" />
              </Button>
            </div>
            <p className="mt-2 text-center text-[11px] text-ds-text-muted">
              Press Enter to send, Shift + Enter for a new line
            </p>
          </div>
        </div>
      </div>

      {/* Clear Chat Confirmation Dialog */}
      <Dialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-ds-warning" />
              Clear Chat History
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to clear all messages in this conversation? This action cannot
              be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setClearDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleClearChat}
              className="gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Clear Chat
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ── Auto-reply Helper ──────────────────────────────────────────────────────

function getAutoReply(userMessage: string): string {
  const lower = userMessage.toLowerCase();

  if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
    return "Hello! I'm your AI assistant. How can I help you today? Feel free to ask about development, debugging, architecture, or any technical questions.";
  }

  if (lower.includes('api') || lower.includes('rest')) {
    return "Here are some best practices for API development:\n\n**1. Consistent Naming Conventions**\nUse plural nouns for resources (e.g., `/users`, `/products`)\n\n**2. Proper HTTP Methods**\n- GET: Retrieve resources\n- POST: Create new resources\n- PUT/PATCH: Update resources\n- DELETE: Remove resources\n\n**3. Versioning**\nInclude API version in the URL: `/api/v1/users`\n\n**4. Error Handling**\nReturn consistent error formats with appropriate HTTP status codes.\n\nWould you like me to elaborate on any of these?";
  }

  if (lower.includes('react') || lower.includes('component')) {
    return "Here are some React best practices I'd recommend:\n\n**1. Component Architecture**\n- Keep components small and focused (Single Responsibility)\n- Extract reusable logic into custom hooks\n- Use composition over prop drilling\n\n**2. Performance Optimization**\n- Use `React.memo()` for expensive renders\n- Implement `useMemo` and `useCallback` where beneficial\n- Lazy load routes with `React.lazy()`\n\n**3. State Management**\n- Keep state as local as possible\n- Use Zustand or Context API for shared state\n- Consider server state libraries like TanStack Query\n\nWould you like to dive deeper into any of these topics?";
  }

  if (lower.includes('typescript') || lower.includes('type')) {
    return "TypeScript is a great choice for type safety! Here are some advanced tips:\n\n**1. Utility Types**\n- `Partial<T>`, `Required<T>`, `Pick<T, K>`, `Omit<T, K>`\n- `Record<K, V>` for key-value types\n- `ReturnType<T>` to infer function return types\n\n**2. Generics**\nCreate reusable, type-safe functions and components.\n\n**3. Discriminated Unions**\nPerfect for handling different state variations.\n\nLet me know if you'd like code examples for any of these!";
  }

  return `That's a great question! Here are my thoughts on "${userMessage.slice(0, 50)}...":\n\nI'd recommend breaking this down into smaller steps:\n\n1. **Define the problem clearly** — Understand what you're trying to achieve\n2. **Research existing solutions** — Don't reinvent the wheel\n3. **Start with a minimal implementation** — Get something working first\n4. **Iterate and improve** — Refine based on feedback\n\nWould you like me to go into more detail on any specific aspect?`;
}
