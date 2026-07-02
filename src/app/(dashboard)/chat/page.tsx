"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Sparkles,
  Download,
  Trash2,
  Menu,
  X,
  Loader2,
  FileText,
  Search,
  Shield,
  BookOpen,
  MessageSquare,
  Wand2,
  History,
  Paperclip,
  FileIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import {
  EnhancedChatConversation,
  RichChatMessage,
  AIActionMode,
  ENHANCED_CONVERSATIONS,
  ENHANCED_SUGGESTED_PROMPTS,
  MOCK_CURRENT_CONTEXT,
  MOCK_DOCUMENT_ANALYSIS,
  ContextItem,
} from "@/lib/mock-data";
import { ChatSidebar } from "@/components/chat/ChatSidebar";
import { ChatInput, UploadedFile } from "@/components/chat/ChatInput";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { ContextPanel } from "@/components/chat/ContextPanel";
import { DocumentPanel } from "@/components/chat/DocumentPanel";

const QUICK_ACTIONS = [
  { id: "review_contract", label: "Review Contract", icon: "FileText", color: "text-blue-500" },
  { id: "explain_clause", label: "Explain Clause", icon: "Search", color: "text-purple-500" },
  { id: "draft_nda", label: "Draft NDA", icon: "Wand2", color: "text-green-500" },
  { id: "gst_question", label: "GST Question", icon: "Shield", color: "text-orange-500" },
  { id: "employment_law", label: "Employment Law", icon: "BookOpen", color: "text-cyan-500" },
  { id: "startup_compliance", label: "Startup Compliance", icon: "MessageSquare", color: "text-pink-500" },
];

const ICON_MAP: Record<string, React.ReactNode> = {
  FileText: <FileText className="w-4 h-4" />,
  Search: <Search className="w-4 h-4" />,
  Wand2: <Wand2 className="w-4 h-4" />,
  Shield: <Shield className="w-4 h-4" />,
  BookOpen: <BookOpen className="w-4 h-4" />,
  MessageSquare: <MessageSquare className="w-4 h-4" />,
};

export interface ConversationDocument {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadedAt?: Date;
  content?: string;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileExtension(filename: string): string {
  return filename.slice(((filename.lastIndexOf(".") - 1) >>> 0) + 2).toLowerCase();
}

export default function ChatPage() {
  const [conversations, setConversations] = useState<EnhancedChatConversation[]>(ENHANCED_CONVERSATIONS);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<RichChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedActionMode, setSelectedActionMode] = useState<AIActionMode>("ask");
  const [currentContext, setCurrentContext] = useState<ContextItem[]>(MOCK_CURRENT_CONTEXT);
  const [contextCollapsed, setContextCollapsed] = useState(false);
  const [analyzedDocument, setAnalyzedDocument] = useState<typeof MOCK_DOCUMENT_ANALYSIS | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Document state
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [conversationDocuments, setConversationDocuments] = useState<ConversationDocument[]>([]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleNewChat = () => {
    setMessages([]);
    setSelectedConversationId(null);
    setAnalyzedDocument(null);
    setUploadedFiles([]);
    setConversationDocuments([]);
  };

  // Convert UploadedFile to ConversationDocument
  const handleFilesChange = useCallback((files: UploadedFile[]) => {
    setUploadedFiles(files);

    // Convert to conversation documents for display
    const docs: ConversationDocument[] = files
      .filter(f => f.progress === 100)
      .map(f => ({
        id: f.id,
        name: f.name,
        type: f.type || "." + getFileExtension(f.name),
        size: formatFileSize(f.size),
        uploadedAt: new Date(),
      }));

    setConversationDocuments(docs);
  }, []);

  // Remove a file from upload list
  const handleRemoveFile = useCallback((fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
    setConversationDocuments(prev => prev.filter(d => d.id !== fileId));
  }, []);

  // Remove a document from conversation context
  const handleRemoveDocument = useCallback((documentId: string) => {
    setConversationDocuments(prev => prev.filter(d => d.id !== documentId));
    setUploadedFiles(prev => prev.filter(f => f.id !== documentId));
  }, []);

  // View document (placeholder - would open document viewer)
  const handleViewDocument = useCallback((documentId: string) => {
    const doc = conversationDocuments.find(d => d.id === documentId);
    if (doc) {
      console.log("View document:", doc);
      // Would open document viewer modal/panel
    }
  }, [conversationDocuments]);

  const handleSend = async () => {
    if (!inputValue.trim() && uploadedFiles.length === 0) return;

    const userMessage: RichChatMessage = {
      id: `msg_${Date.now()}`,
      role: "user",
      content: inputValue,
      timestamp: new Date(),
    };

    const history = [...messages, userMessage];
    setMessages(history);
    setInputValue("");
    setIsTyping(true);

    // Check if user is asking about a document or contract
    const lowerMsg = inputValue.toLowerCase();
    if (lowerMsg.includes("analyze") || lowerMsg.includes("review") || lowerMsg.includes("contract")) {
      setAnalyzedDocument(MOCK_DOCUMENT_ANALYSIS);
    }

    const aiMessageId = `msg_${Date.now()}_ai`;

    // Prepare documents for API (convert files to base64)
    const documentsForApi = await Promise.all(
      uploadedFiles
        .filter(f => f.progress === 100)
        .map(async (f) => ({
          id: f.id,
          name: f.name,
          type: f.type,
          content: f.file ? await fileToBase64(f.file) : undefined,
        }))
    );

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actionMode: selectedActionMode,
          messages: history
            .filter(m => m.role === "user" || m.role === "ai")
            .map(m => ({ role: m.role === "ai" ? "assistant" : "user", content: m.content })),
          documents: documentsForApi,
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error(`AI request failed with status ${response.status}`);
      }

      setMessages(prev => [
        ...prev,
        {
          id: aiMessageId,
          role: "ai",
          content: "",
          timestamp: new Date(),
          actionMode: selectedActionMode,
          documentRef: conversationDocuments.length > 0 ? {
            id: conversationDocuments[0].id,
            name: conversationDocuments[0].name,
            type: conversationDocuments[0].type,
          } : undefined,
        },
      ]);
      setIsTyping(false);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let content = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        content += decoder.decode(value, { stream: true });
        setMessages(prev => prev.map(m => (m.id === aiMessageId ? { ...m, content } : m)));
      }
    } catch (error) {
      console.error("AI chat error:", error);
      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        {
          id: `msg_${Date.now()}_err`,
          role: "ai",
          content:
            "Sorry, I ran into an error reaching the AI service. Check that MINIMAX_API_KEY is configured correctly and try again.",
          timestamp: new Date(),
        },
      ]);
    }
  };

  // Helper to convert file to base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion);
    inputRef.current?.focus();
  };

  const handleQuickAction = (actionId: string) => {
    const actionLabels: Record<string, string> = {
      review_contract: "Review my employment agreement",
      explain_clause: "Explain the liability clause in my MSA",
      draft_nda: "Draft an NDA for a new vendor",
      gst_question: "What GST applies to SaaS companies?",
      employment_law: "What are the key employment law requirements for my startup?",
      startup_compliance: "What compliance do I need for my startup?",
    };
    setInputValue(actionLabels[actionId] || "");
    inputRef.current?.focus();
  };

  const handleCopy = () => {
    // Copy functionality handled in MessageBubble
  };

  const handleSave = () => {
    // Save to workspace functionality
    console.log("Saving to workspace...");
  };

  const handleShare = () => {
    // Share functionality
    console.log("Sharing...");
  };

  const handleExport = (format: "pdf" | "docx" | "markdown") => {
    console.log(`Exporting as ${format}...`);
    // Export functionality
  };

  const handleRemoveContext = (id: string) => {
    setCurrentContext(prev => prev.filter(item => item.id !== id));
  };

  const handleTogglePin = (id: string) => {
    setConversations(prev => prev.map(conv =>
      conv.id === id ? { ...conv, isPinned: !conv.isPinned } : conv
    ));
  };

  const handleMoveToTrash = (id: string) => {
    setConversations(prev => prev.map(conv =>
      conv.id === id ? { ...conv, folder: "trash" as const } : conv
    ));
  };

  const handleRestore = (id: string) => {
    setConversations(prev => prev.map(conv =>
      conv.id === id ? { ...conv, folder: "recent" as const } : conv
    ));
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <ChatSidebar
        conversations={conversations}
        selectedId={selectedConversationId}
        onSelect={setSelectedConversationId}
        onNewChat={handleNewChat}
        onTogglePin={handleTogglePin}
        onMoveToTrash={handleMoveToTrash}
        onRestore={handleRestore}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="h-14 px-4 border-b border-border flex items-center justify-between shrink-0 bg-gradient-to-r from-primary/5 to-transparent">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-2 rounded-lg hover:bg-muted transition-colors md:hidden"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary-foreground" />
              </div>
              <div>
                <span className="text-sm font-semibold text-foreground">LegalOS AI</span>
                <span className="text-xs text-muted-foreground ml-2 hidden sm:inline">
                  {getGreeting()}, Jnanesh 👋
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={handleNewChat}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors text-sm font-medium"
            >
              <Sparkles className="w-4 h-4" />
              New Chat
            </button>
            {messages.length > 0 && (
              <>
                <Button variant="ghost" size="icon-sm" onClick={() => { }}>
                  <History className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon-sm" onClick={() => setMessages([])}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Context Panel with Documents */}
        <ContextPanel
          context={currentContext}
          onRemove={handleRemoveContext}
          collapsed={contextCollapsed}
          onToggleCollapse={() => setContextCollapsed(!contextCollapsed)}
          documents={conversationDocuments}
          onRemoveDocument={handleRemoveDocument}
          onViewDocument={handleViewDocument}
        />

        {/* Messages Area */}
        <ScrollArea className="flex-1">
          <div className="max-w-4xl mx-auto p-4 space-y-4">
            {messages.length === 0 && !isTyping && (
              /* Welcome State */
              <div className="py-8 space-y-8">
                {/* Welcome Header */}
                <div className="text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/20">
                    <Sparkles className="w-7 h-7 text-primary-foreground" />
                  </div>
                  <h1 className="text-2xl font-bold text-foreground">
                    {getGreeting()}, Jnanesh 👋
                  </h1>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto">
                    Your AI legal copilot for contracts, compliance, GST, employment law, and more.
                    I understand your company context and can help with all your legal needs.
                  </p>
                  {/* Document upload hint */}
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-muted/50 rounded-full text-sm text-muted-foreground">
                    <Paperclip className="w-4 h-4" />
                    <span>Upload PDF, DOC, or DOCX files to get AI-powered analysis</span>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="space-y-3">
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider text-center">
                    Quick Actions
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {QUICK_ACTIONS.map((action) => (
                      <button
                        key={action.id}
                        onClick={() => handleQuickAction(action.id)}
                        className="flex items-center gap-3 p-3 rounded-xl border border-border hover:bg-muted/50 hover:border-primary/30 transition-all text-left group"
                      >
                        <div className={cn("shrink-0", action.color)}>
                          {ICON_MAP[action.icon]}
                        </div>
                        <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                          {action.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Suggested Prompts */}
                <div className="space-y-3">
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider text-center">
                    Try asking me
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {ENHANCED_SUGGESTED_PROMPTS.map((prompt, index) => (
                      <button
                        key={index}
                        onClick={() => handleSuggestionClick(prompt.text)}
                        className="text-xs px-3 py-1.5 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {prompt.text}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Chat Messages */}
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                onCopy={handleCopy}
                onSave={handleSave}
                onShare={handleShare}
                onExport={handleExport}
              />
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-start gap-3">
                <Avatar size="sm">
                  <AvatarFallback className="bg-gradient-to-br from-primary to-primary/60 text-primary-foreground text-xs font-medium">
                    AI
                  </AvatarFallback>
                </Avatar>
                <div className="rounded-2xl rounded-tl-sm bg-muted border border-border px-4 py-3">
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Input Area */}
        <ChatInput
          value={inputValue}
          onChange={setInputValue}
          onSend={handleSend}
          onSuggestionClick={handleSuggestionClick}
          selectedActionMode={selectedActionMode}
          onActionModeChange={setSelectedActionMode}
          isLoading={isTyping}
          uploadedFiles={uploadedFiles}
          onFilesChange={handleFilesChange}
          onRemoveFile={handleRemoveFile}
        />
      </div>

      {/* Document Panel */}
      <DocumentPanel
        document={analyzedDocument}
        onClose={() => setAnalyzedDocument(null)}
      />
    </div>
  );
}
