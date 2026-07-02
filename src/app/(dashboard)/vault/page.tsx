"use client";

import React, { useState, useMemo, useCallback, useRef } from "react";
import {
  Search, Filter, Plus, FileText, MoreHorizontal, ChevronDown,
  ArrowUpDown, Eye, Edit, Trash2, Download, Share2, Upload, FolderPlus,
  LayoutGrid, List, X, Clock, User, Tag, Link2, Calendar, HardDrive,
  CheckCircle2, AlertCircle, File, FileCheck, FolderOpen, Sparkles,
  ChevronRight, Star
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  VAULT_DOCUMENTS, VAULT_CATEGORIES, DocumentVaultItem, DocumentCategory,
  getVaultStats, MOCK_USERS
} from "@/lib/mock-data";

// File type configuration
const FILE_TYPES = ["All", "PDF", "DOCX", "XLSX", "PNG", "JPG"] as const;
type FileTypeFilter = typeof FILE_TYPES[number];

// Sort options
const SORT_OPTIONS = [
  { value: "name", label: "Name A–Z" },
  { value: "date", label: "Date (Newest)" },
  { value: "size", label: "Size (Largest)" },
  { value: "type", label: "File Type" },
] as const;

type SortValue = typeof SORT_OPTIONS[number]["value"];

// File type colors
const fileTypeColors: Record<string, { bg: string; text: string; border: string }> = {
  pdf: { bg: "bg-red-500/10", text: "text-red-500", border: "border-red-500/20" },
  docx: { bg: "bg-blue-500/10", text: "text-blue-500", border: "border-blue-500/20" },
  xlsx: { bg: "bg-green-500/10", text: "text-green-500", border: "border-green-500/20" },
  png: { bg: "bg-purple-500/10", text: "text-purple-500", border: "border-purple-500/20" },
  jpg: { bg: "bg-orange-500/10", text: "text-orange-500", border: "border-orange-500/20" },
};

const getFileTypeColor = (type: string) => fileTypeColors[type.toLowerCase()] || { bg: "bg-muted", text: "text-muted-foreground", border: "border-muted" };

// Get initials helper
const getInitials = (name: string) =>
  name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();

// Format date helper
const formatDate = (date: Date) => {
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

// Relative time helper
const getRelativeTime = (date: Date) => {
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
};

export default function VaultPage() {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [selectedCategory, setSelectedCategory] = useState<DocumentCategory | "all">("all");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<FileTypeFilter>("All");
  const [sortBy, setSortBy] = useState<SortValue>("date");
  const [selectedDocument, setSelectedDocument] = useState<DocumentVaultItem | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Get vault stats
  const stats = useMemo(() => getVaultStats(), []);

  // Filter and sort documents
  const filteredDocuments = useMemo(() => {
    return VAULT_DOCUMENTS.filter((doc) => {
      // Category filter
      const matchesCategory = selectedCategory === "all" || doc.category === selectedCategory;
      // Search filter
      const matchesSearch = search === "" ||
        doc.name.toLowerCase().includes(search.toLowerCase()) ||
        doc.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase())) ||
        doc.description?.toLowerCase().includes(search.toLowerCase());
      // Type filter
      const matchesType = typeFilter === "All" || doc.type.toUpperCase() === typeFilter;
      return matchesCategory && matchesSearch && matchesType;
    }).sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "date":
          return b.uploadedAt.getTime() - a.uploadedAt.getTime();
        case "size":
          const sizeA = parseFloat(a.size) || 0;
          const sizeB = parseFloat(b.size) || 0;
          return sizeB - sizeA;
        case "type":
          return a.type.localeCompare(b.type);
        default:
          return 0;
      }
    });
  }, [selectedCategory, search, typeFilter, sortBy]);

  // Handle drag and drop
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      setShowUploadModal(true);
    }
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setShowUploadModal(true);
    }
  }, []);

  // Get category name
  const getCategoryName = (id: DocumentCategory | "all") => {
    if (id === "all") return "All Documents";
    const cat = VAULT_CATEGORIES.find(c => c.id === id);
    return cat?.name || id;
  };

  return (
    <div className="flex h-full">
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="border-b border-border px-6 pt-6 pb-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Document Vault</h1>
              <p className="text-muted-foreground text-sm mt-0.5">
                {stats.totalDocs} documents · {stats.totalSize} · All your legal documents in one place
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowUploadModal(true)}>
                <FolderPlus className="w-4 h-4 mr-1.5" />
                New Folder
              </Button>
              <Button size="sm" onClick={() => setShowUploadModal(true)}>
                <Upload className="w-4 h-4 mr-1.5" />
                Upload
              </Button>
            </div>
          </div>

          {/* Search row */}
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                placeholder="Search documents, tags..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-9 text-sm"
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
                  <X className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground" />
                </button>
              )}
            </div>

            {/* Type filter */}
            <DropdownMenu>
              <DropdownMenuTrigger className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5")}>
                <Filter className="w-3.5 h-3.5" />
                {typeFilter === "All" ? "File Type" : typeFilter}
                {typeFilter !== "All" && (
                  <span className="ml-0.5 w-1.5 h-1.5 rounded-full bg-primary" />
                )}
                <ChevronDown className="w-3.5 h-3.5 ml-0.5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36">
                {FILE_TYPES.map((t) => (
                  <DropdownMenuItem
                    key={t}
                    onClick={() => setTypeFilter(t)}
                    className={typeFilter === t ? "bg-muted" : ""}
                  >
                    {t}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Sort dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5")}>
                <ArrowUpDown className="w-3.5 h-3.5" />
                {SORT_OPTIONS.find(o => o.value === sortBy)?.label}
                <ChevronDown className="w-3.5 h-3.5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {SORT_OPTIONS.map((o) => (
                  <DropdownMenuItem
                    key={o.value}
                    onClick={() => setSortBy(o.value)}
                    className={sortBy === o.value ? "bg-muted" : ""}
                  >
                    {o.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* View toggle */}
            <div className="flex border border-border rounded-lg overflow-hidden">
              <button
                onClick={() => setView("grid")}
                className={cn("p-2 transition-colors", view === "grid" ? "bg-muted" : "hover:bg-muted/50")}
              >
                <LayoutGrid className="w-4 h-4 text-muted-foreground" />
              </button>
              <button
                onClick={() => setView("list")}
                className={cn("p-2 transition-colors", view === "list" ? "bg-muted" : "hover:bg-muted/50")}
              >
                <List className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          </div>

          {/* Category chips */}
          <div className="flex gap-2 overflow-x-auto pb-1 -mb-1">
            <button
              onClick={() => setSelectedCategory("all")}
              className={cn(
                "shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border flex items-center gap-1.5",
                selectedCategory === "all"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-transparent text-muted-foreground border-border hover:border-foreground/30 hover:text-foreground"
              )}
            >
              <FolderOpen className="w-3.5 h-3.5" />
              All
              <span className="ml-1 text-xs opacity-70">{stats.totalDocs}</span>
            </button>
            {stats.byCategory.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id as DocumentCategory)}
                className={cn(
                  "shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border flex items-center gap-1.5",
                  selectedCategory === cat.id
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-transparent text-muted-foreground border-border hover:border-foreground/30 hover:text-foreground"
                )}
              >
                <span>{cat.icon}</span>
                {cat.name}
                <span className="ml-1 text-xs opacity-70">{cat.count}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Documents area */}
        <ScrollArea className="flex-1">
          <div className="p-6">
            {filteredDocuments.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-border rounded-xl"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <FileText className="w-12 h-12 text-muted-foreground/30 mb-4" />
                <h3 className="font-medium text-lg text-foreground mb-1">No documents found</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {search ? "Try adjusting your search or filters" : "Drag and drop files here or click to upload"}
                </p>
                <Button variant="outline" onClick={() => setShowUploadModal(true)}>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Documents
                </Button>
              </div>
            ) : view === "grid" ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                {filteredDocuments.map((doc) => (
                  <DocumentGridCard
                    key={doc.id}
                    document={doc}
                    isSelected={selectedDocument?.id === doc.id}
                    onClick={() => setSelectedDocument(doc)}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  />
                ))}
              </div>
            ) : (
              <DocumentListView
                documents={filteredDocuments}
                selectedId={selectedDocument?.id}
                onSelect={setSelectedDocument}
              />
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Detail Panel */}
      {selectedDocument && (
        <DocumentDetailPanel
          document={selectedDocument}
          onClose={() => setSelectedDocument(null)}
        />
      )}

      {/* Upload Modal */}
      <UploadModal
        open={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        categories={VAULT_CATEGORIES}
        isDragging={isDragging}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        fileInputRef={fileInputRef}
        onFileSelect={handleFileSelect}
      />
    </div>
  );
}

// Document Grid Card Component
function DocumentGridCard({
  document,
  isSelected,
  onClick,
  onDragOver,
  onDragLeave,
  onDrop
}: {
  document: DocumentVaultItem;
  isSelected: boolean;
  onClick: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
}) {
  const colors = getFileTypeColor(document.type);

  return (
    <button
      onClick={onClick}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cn(
        "flex flex-col items-start p-4 rounded-xl border transition-all text-left hover:shadow-sm",
        isSelected
          ? "border-primary bg-primary/5"
          : "border-border bg-card hover:border-primary/40"
      )}
    >
      <div className="flex items-center justify-between w-full mb-3">
        <span className={cn("text-xs font-bold px-2 py-1 rounded-md", colors.bg, colors.text)}>
          {document.type.toUpperCase()}
        </span>
        {document.versions && document.versions > 1 && (
          <span className="text-xs text-muted-foreground">v{document.versions}</span>
        )}
      </div>
      <p className="text-xs font-medium text-foreground leading-snug line-clamp-2">{document.name}</p>
      <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
        <span>{document.size}</span>
        <span>·</span>
        <span>{getRelativeTime(document.uploadedAt)}</span>
      </div>
      {document.tags.length > 0 && (
        <div className="flex gap-1 mt-2 flex-wrap">
          {document.tags.slice(0, 2).map(tag => (
            <span key={tag} className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
              {tag}
            </span>
          ))}
          {document.tags.length > 2 && (
            <span className="text-xs text-muted-foreground">+{document.tags.length - 2}</span>
          )}
        </div>
      )}
    </button>
  );
}

// Document List View Component
function DocumentListView({
  documents,
  selectedId,
  onSelect
}: {
  documents: DocumentVaultItem[];
  selectedId?: string;
  onSelect: (doc: DocumentVaultItem) => void;
}) {
  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <div className="grid grid-cols-[2fr_100px_100px_120px_100px] gap-4 px-4 py-2.5 bg-muted/50 border-b border-border">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Name</div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Type</div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Size</div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Modified</div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"></div>
      </div>
      {documents.map((doc) => {
        const colors = getFileTypeColor(doc.type);
        return (
          <button
            key={doc.id}
            onClick={() => onSelect(doc)}
            className={cn(
              "w-full grid grid-cols-[2fr_100px_100px_120px_100px] gap-4 px-4 py-3 border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors text-left",
              selectedId === doc.id && "bg-muted/30"
            )}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className={cn("text-xs font-bold px-1.5 py-0.5 rounded shrink-0", colors.bg, colors.text)}>
                {doc.type.toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="text-sm text-foreground truncate">{doc.name}</p>
                {doc.tags.length > 0 && (
                  <p className="text-xs text-muted-foreground truncate">{doc.tags.join(", ")}</p>
                )}
              </div>
            </div>
            <span className="text-sm text-muted-foreground flex items-center">{doc.type.toUpperCase()}</span>
            <span className="text-sm text-muted-foreground flex items-center">{doc.size}</span>
            <span className="text-sm text-muted-foreground flex items-center">{getRelativeTime(doc.uploadedAt)}</span>
            <div className="flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
              <DropdownMenu>
                <DropdownMenuTrigger className={buttonVariants({ variant: "ghost", size: "icon" }) + " h-8 w-8"}>
                  <MoreHorizontal className="w-4 h-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem><Eye className="w-4 h-4 mr-2" />Preview</DropdownMenuItem>
                  <DropdownMenuItem><Download className="w-4 h-4 mr-2" />Download</DropdownMenuItem>
                  <DropdownMenuItem><Share2 className="w-4 h-4 mr-2" />Share</DropdownMenuItem>
                  <DropdownMenuItem><Edit className="w-4 h-4 mr-2" />Rename</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-destructive"><Trash2 className="w-4 h-4 mr-2" />Delete</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </button>
        );
      })}
    </div>
  );
}

// Document Detail Panel Component
function DocumentDetailPanel({
  document,
  onClose
}: {
  document: DocumentVaultItem;
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] = useState<"details" | "versions" | "related">("details");
  const colors = getFileTypeColor(document.type);
  const category = VAULT_CATEGORIES.find(c => c.id === document.category);

  // Get related contract if exists
  const relatedContract = document.relatedContractId
    ? VAULT_DOCUMENTS.find(d => d.id === document.relatedContractId)
    : null;

  // Mock version history
  const versions = [
    { version: `v${document.versions || 1}`, date: document.uploadedAt, by: document.uploadedBy, note: "Initial upload" },
    ...(document.versions && document.versions > 1 ? [
      { version: `v${(document.versions || 1) - 1}`, date: new Date(document.uploadedAt.getTime() - 86400000 * 3), by: document.uploadedBy, note: "Minor corrections" }
    ] : [])
  ];

  return (
    <div className="w-[420px] border-l border-border bg-card flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center shrink-0", colors.bg)}>
            <FileText className={cn("w-4 h-4", colors.text)} />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-foreground text-sm leading-tight line-clamp-1">{document.name}</p>
            <p className="text-xs text-muted-foreground">{document.type.toUpperCase()} · {document.size}</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border shrink-0">
        {(["details", "versions", "related"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "flex-1 py-2.5 text-xs font-medium transition-colors border-b-2 -mb-px",
              activeTab === tab
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {tab === "details" ? "Details" : tab === "versions" ? "Versions" : "Related"}
          </button>
        ))}
      </div>

      {/* Content */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {activeTab === "details" && (
            <>
              {/* Quick actions */}
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1">
                  <Eye className="w-3.5 h-3.5 mr-1.5" />Preview
                </Button>
                <Button variant="outline" size="sm" className="flex-1">
                  <Download className="w-3.5 h-3.5 mr-1.5" />Download
                </Button>
              </div>

              {/* Description */}
              {document.description && (
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground leading-relaxed">{document.description}</p>
                </div>
              )}

              {/* Category */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <FolderOpen className="w-3.5 h-3.5" />Category
                </span>
                <span className="text-xs font-medium text-foreground flex items-center gap-1">
                  <span>{category?.icon}</span>
                  {category?.name}
                </span>
              </div>

              <Separator />

              {/* Details grid */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <HardDrive className="w-3.5 h-3.5" />Size
                  </span>
                  <span className="text-xs font-medium text-foreground">{document.size}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />Uploaded
                  </span>
                  <span className="text-xs font-medium text-foreground">{formatDate(document.uploadedAt)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />Uploaded by
                  </span>
                  <span className="text-xs font-medium text-foreground">{document.uploadedBy}</span>
                </div>
                {document.versions && document.versions > 1 && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <FileCheck className="w-3.5 h-3.5" />Versions
                    </span>
                    <span className="text-xs font-medium text-foreground">{document.versions}</span>
                  </div>
                )}
              </div>

              <Separator />

              {/* Tags */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />Tags
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {document.tags.map(tag => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Share options */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5" />Share
                </h4>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    <Share2 className="w-3.5 h-3.5 mr-1.5" />Share Link
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    <User className="w-3.5 h-3.5 mr-1.5" />Invite
                  </Button>
                </div>
              </div>

              <Separator />

              {/* Danger zone */}
              <div className="p-3 rounded-lg border border-destructive/20 bg-destructive/5">
                <h4 className="text-xs font-semibold text-destructive mb-2">Danger Zone</h4>
                <Button variant="outline" size="sm" className="w-full text-destructive border-destructive/20 hover:bg-destructive/10">
                  <Trash2 className="w-3.5 h-3.5 mr-1.5" />Delete Document
                </Button>
              </div>
            </>
          )}

          {activeTab === "versions" && (
            <div className="space-y-3">
              {versions.map((v, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className={cn("w-6 h-6 rounded-full flex items-center justify-center shrink-0",
                      i === 0 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    )}>
                      <FileCheck className="w-3 h-3" />
                    </div>
                    {i < versions.length - 1 && <div className="w-px bg-border mt-1" style={{ minHeight: 16 }} />}
                  </div>
                  <div className="pb-3 last:pb-0">
                    <p className="text-xs font-semibold text-foreground">{v.version}{i === 0 && " — current"}</p>
                    <p className="text-xs text-muted-foreground">{v.by} · {getRelativeTime(v.date)}</p>
                    <p className="text-xs text-muted-foreground">{v.note}</p>
                  </div>
                </div>
              ))}
              <Button variant="outline" size="sm" className="w-full">
                <Upload className="w-3.5 h-3.5 mr-1.5" />Upload New Version
              </Button>
            </div>
          )}

          {activeTab === "related" && (
            <div className="space-y-3">
              {relatedContract && (
                <>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Related Contract</h4>
                  <div className="p-3 rounded-lg border border-border bg-card hover:border-primary/40 transition-colors cursor-pointer">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium text-foreground">{relatedContract.name}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{relatedContract.type.toUpperCase()} · {relatedContract.size}</p>
                  </div>
                </>
              )}

              {!relatedContract && (
                <div className="text-center py-8">
                  <Link2 className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No related contracts</p>
                  <Button variant="link" size="sm" className="mt-2">
                    Link to Contract
                  </Button>
                </div>
              )}

              <Separator />

              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Similar Documents</h4>
              {VAULT_DOCUMENTS
                .filter(d => d.category === document.category && d.id !== document.id)
                .slice(0, 3)
                .map(doc => (
                  <div key={doc.id} className="p-3 rounded-lg border border-border bg-card hover:border-primary/40 transition-colors cursor-pointer">
                    <div className="flex items-center gap-2">
                      <span className={cn("text-xs font-bold px-1.5 py-0.5 rounded", getFileTypeColor(doc.type).bg, getFileTypeColor(doc.type).text)}>
                        {doc.type.toUpperCase()}
                      </span>
                      <span className="text-sm font-medium text-foreground truncate">{doc.name}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{doc.size} · {getRelativeTime(doc.uploadedAt)}</p>
                  </div>
                ))}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

// Upload Modal Component
function UploadModal({
  open,
  onClose,
  categories,
  isDragging,
  onDragOver,
  onDragLeave,
  onDrop,
  fileInputRef,
  onFileSelect
}: {
  open: boolean;
  onClose: () => void;
  categories: typeof VAULT_CATEGORIES;
  isDragging: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<DocumentCategory | "">("");
  const [tags, setTags] = useState("");
  const [description, setDescription] = useState("");

  const handleClose = () => {
    setSelectedFiles([]);
    setUploadProgress(0);
    setIsUploading(false);
    setSelectedCategory("");
    setTags("");
    setDescription("");
    onClose();
  };

  const handleFileDrop = (e: React.DragEvent) => {
    onDrop(e);
    const files = Array.from(e.dataTransfer.files);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;
    setIsUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 200));
      setUploadProgress(i);
    }

    // Upload complete
    setTimeout(() => {
      handleClose();
    }, 500);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Upload Documents</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Drop zone */}
          <div
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={handleFileDrop}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer",
              isDragging
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50 hover:bg-muted/30"
            )}
          >
            <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm font-medium text-foreground mb-1">
              {isDragging ? "Drop files here" : "Drag and drop files here"}
            </p>
            <p className="text-xs text-muted-foreground mb-3">
              or click to browse
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {["PDF", "DOCX", "XLSX", "PNG", "JPG"].map(type => (
                <span key={type} className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground">
                  {type}
                </span>
              ))}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.docx,.xlsx,.png,.jpg"
              onChange={onFileSelect}
              className="hidden"
            />
          </div>

          {/* Selected files */}
          {selectedFiles.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Selected Files ({selectedFiles.length})
              </h4>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {selectedFiles.map((file, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-2 min-w-0">
                      <File className="w-4 h-4 text-muted-foreground shrink-0" />
                      <span className="text-sm text-foreground truncate">{file.name}</span>
                      <span className="text-xs text-muted-foreground shrink-0">
                        ({(file.size / 1024 / 1024).toFixed(2)} MB)
                      </span>
                    </div>
                    <button
                      onClick={() => removeFile(i)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Category selection */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Category
            </label>
            <DropdownMenu>
              <DropdownMenuTrigger className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-full justify-between")}>
                {selectedCategory
                  ? categories.find(c => c.id === selectedCategory)?.name
                  : "Select category"}
                <ChevronDown className="w-4 h-4 ml-2" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-full">
                {categories.map(cat => (
                  <DropdownMenuItem
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                  >
                    <span className="mr-2">{cat.icon}</span>
                    {cat.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Tags (comma separated)
            </label>
            <Input
              placeholder="e.g., important, contract, 2024"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="h-9 text-sm"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Description
            </label>
            <textarea
              placeholder="Add a description for these documents..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>

          {/* Upload progress */}
          {isUploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Uploading...</span>
                <span className="text-foreground">{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="h-2" />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isUploading}>
            Cancel
          </Button>
          <Button
            onClick={handleUpload}
            disabled={selectedFiles.length === 0 || isUploading}
          >
            {isUploading ? "Uploading..." : `Upload ${selectedFiles.length > 0 ? `(${selectedFiles.length})` : ""}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
