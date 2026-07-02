"use client";

import React, { useState, useEffect, useRef } from "react";
import {
    Search, Sparkles, Send, ArrowRight, BookOpen, Scale,
    ChevronRight, Clock, FileText, Copy, Check, X,
    MessageSquare, Filter, Bookmark, History, ExternalLink,
    Lightbulb, AlertCircle, CheckCircle2, ArrowUpRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import {
    LEGAL_TOPICS,
    generateLegalResponse,
    getTopicById,
    getSuggestedQuestions,
    type LegalTopic,
    type ResearchResponse,
    type ResearchMessage,
    type ResearchConversation,
    createNewConversation,
    addMessageToConversation,
    getCurrentConversation,
    getAllConversations
} from "@/lib/legal-research";

// ============================================================================
// CSS STYLES
// ============================================================================

const CSS = `
.research-page {
    height: 100vh;
    display: flex;
    flex-direction: column;
    background: var(--background);
}

.research-header {
    padding: 16px 24px;
    border-bottom: 1px solid var(--border);
    background: var(--card);
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.research-main {
    flex: 1;
    display: flex;
    overflow: hidden;
}

/* Topics Sidebar */
.topics-sidebar {
    width: 280px;
    border-right: 1px solid var(--border);
    background: var(--card);
    display: flex;
    flex-direction: column;
}

.topics-sidebar-header {
    padding: 16px;
    border-bottom: 1px solid var(--border);
}

.topics-list {
    flex: 1;
    overflow-y: auto;
    padding: 8px;
}

.topic-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 12px;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s;
    margin-bottom: 4px;
}

.topic-item:hover {
    background: var(--muted);
}

.topic-item.active {
    background: var(--primary/10);
    border: 1px solid var(--primary/20);
}

.topic-icon {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    background: var(--muted);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--primary);
    shrink: 0;
}

.topic-item.active .topic-icon {
    background: var(--primary);
    color: white;
}

.topic-content h4 {
    font-size: 13px;
    font-weight: 600;
    color: var(--foreground);
    margin-bottom: 2px;
}

.topic-content p {
    font-size: 11px;
    color: var(--muted-foreground);
    line-height: 1.4;
}

/* Chat Area */
.chat-area {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: var(--background);
}

.chat-header {
    padding: 16px 24px;
    border-bottom: 1px solid var(--border);
    background: var(--card);
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.chat-container {
    flex: 1;
    overflow-y: auto;
    padding: 24px;
}

.chat-welcome {
    max-width: 640px;
    margin: 0 auto;
    padding-top: 60px;
    text-align: center;
}

.chat-welcome-icon {
    width: 64px;
    height: 64px;
    border-radius: 16px;
    background: linear-gradient(135deg, var(--primary) to #9333ea);
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 20px;
}

.chat-welcome h2 {
    font-size: 24px;
    font-weight: 700;
    color: var(--foreground);
    margin-bottom: 8px;
}

.chat-welcome p {
    font-size: 14px;
    color: var(--muted-foreground);
    margin-bottom: 32px;
}

.suggested-questions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: center;
    margin-bottom: 32px;
}

.suggestion-chip {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border-radius: 20px;
    background: var(--card);
    border: 1px solid var(--border);
    font-size: 12px;
    color: var(--foreground);
    cursor: pointer;
    transition: all 0.2s;
}

.suggestion-chip:hover {
    border-color: var(--primary);
    background: var(--primary/5);
}

/* Message Bubbles */
.message-list {
    max-width: 800px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 24px;
}

.user-message {
    display: flex;
    justify-content: flex-end;
}

.user-message-bubble {
    background: var(--primary);
    color: white;
    padding: 12px 16px;
    border-radius: 16px 16px 4px 16px;
    max-width: 70%;
    font-size: 14px;
}

.ai-message {
    display: flex;
    gap: 12px;
}

.ai-avatar {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: linear-gradient(135deg, var(--primary) to #9333ea);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    shrink: 0;
}

.ai-message-content {
    flex: 1;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 4px 16px 16px 16px;
    padding: 20px;
}

/* Research Response Cards */
.response-section {
    margin-bottom: 16px;
}

.response-section:last-child {
    margin-bottom: 0;
}

.response-label {
    font-size: 10px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--muted-foreground);
    margin-bottom: 6px;
    display: flex;
    align-items: center;
    gap: 6px;
}

.response-content {
    font-size: 14px;
    color: var(--foreground);
    line-height: 1.6;
}

.response-summary {
    font-size: 15px;
    font-weight: 500;
    color: var(--foreground);
    padding: 12px 16px;
    background: var(--primary/5);
    border-left: 3px solid var(--primary);
    border-radius: 0 8px 8px 0;
    margin-bottom: 16px;
}

.response-law {
    font-size: 13px;
    color: var(--primary);
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 6px;
}

.response-example,
.response-impact {
    background: var(--muted);
    padding: 12px 14px;
    border-radius: 8px;
    font-size: 13px;
}

.response-actions {
    display: flex;
    gap: 8px;
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid var(--border);
}

.action-btn {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 6px 10px;
    border-radius: 6px;
    font-size: 11px;
    color: var(--muted-foreground);
    cursor: pointer;
    transition: all 0.2s;
    border: none;
    background: none;
}

.action-btn:hover {
    background: var(--muted);
    color: var(--foreground);
}

/* Action Items List */
.action-items {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.action-item {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 10px 12px;
    background: var(--muted);
    border-radius: 8px;
    font-size: 13px;
}

.action-item-icon {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: var(--primary/10);
    color: var(--primary);
    display: flex;
    align-items: center;
    justify-content: center;
    shrink: 0;
    font-size: 10px;
}

/* Related Cases */
.cases-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.case-item {
    padding: 12px;
    background: var(--muted);
    border-radius: 8px;
    border-left: 3px solid var(--primary);
}

.case-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--foreground);
    margin-bottom: 4px;
}

.case-citation {
    font-size: 11px;
    color: var(--muted-foreground);
    margin-bottom: 6px;
}

.case-summary {
    font-size: 12px;
    color: var(--muted-foreground);
    line-height: 1.5;
}

/* Related Sections */
.related-sections {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

.related-chip {
    padding: 4px 10px;
    background: var(--muted);
    border-radius: 4px;
    font-size: 11px;
    color: var(--foreground);
}

/* Input Area */
.input-area {
    padding: 16px 24px;
    border-top: 1px solid var(--border);
    background: var(--card);
}

.input-container {
    max-width: 800px;
    margin: 0 auto;
    display: flex;
    gap: 12px;
    align-items: flex-end;
}

.query-input {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.query-input input {
    width: 100%;
    height: 48px;
    padding: 0 16px;
    border: 1px solid var(--border);
    border-radius: 12px;
    font-size: 14px;
    background: var(--background);
    color: var(--foreground);
    outline: none;
    transition: all 0.2s;
}

.query-input input:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary/10);
}

.query-input input::placeholder {
    color: var(--muted-foreground);
}

.query-hint {
    font-size: 11px;
    color: var(--muted-foreground);
    padding-left: 4px;
}

.send-btn {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    background: var(--primary);
    color: white;
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
}

.send-btn:hover {
    background: var(--primary/90);
}

.send-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

/* Confidence Badge */
.confidence-badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 10px;
    font-weight: 600;
    text-transform: uppercase;
}

.confidence-high {
    background: #22c55e/10;
    color: #22c55e;
}

.confidence-medium {
    background: #eab308/10;
    color: #eab308;
}

.confidence-low {
    background: #ef4444/10;
    color: #ef4444;
}

/* Typing indicator */
.typing-indicator {
    display: flex;
    gap: 4px;
    padding: 12px 16px;
}

.typing-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--muted-foreground);
    animation: typing 1.4s infinite;
}

.typing-dot:nth-child(2) {
    animation-delay: 0.2s;
}

.typing-dot:nth-child(3) {
    animation-delay: 0.4s;
}

@keyframes typing {
    0%, 60%, 100% {
        transform: translateY(0);
        opacity: 0.4;
    }
    30% {
        transform: translateY(-4px);
        opacity: 1;
    }
}
`;

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function ResearchPage() {
    const [selectedTopic, setSelectedTopic] = useState<LegalTopic | null>(null);
    const [messages, setMessages] = useState<ResearchMessage[]>([]);
    const [inputValue, setInputValue] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [conversations, setConversations] = useState<ResearchConversation[]>([]);
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Load all conversations
        setConversations(getAllConversations());
    }, []);

    useEffect(() => {
        // Scroll to bottom when messages change
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleTopicSelect = (topic: LegalTopic) => {
        setSelectedTopic(topic);
        setMessages([]);
    };

    const handleSendQuery = async () => {
        if (!inputValue.trim() || isLoading) return;

        const query = inputValue.trim();
        setInputValue("");
        setIsLoading(true);

        // Add user message
        const userMessage: ResearchMessage = {
            id: `msg-${Date.now()}`,
            role: "user",
            content: query,
            timestamp: new Date()
        };
        setMessages(prev => [...prev, userMessage]);

        // Simulate AI thinking
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Generate response
        const response = generateLegalResponse(query, selectedTopic?.id);

        const aiMessage: ResearchMessage = {
            id: `msg-${Date.now() + 1}`,
            role: "ai",
            content: response.summary,
            response,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, aiMessage]);
        setIsLoading(false);
    };

    const handleSuggestionClick = (suggestion: string) => {
        setInputValue(suggestion);
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
    };

    return (
        <div className="research-page">
            <style>{CSS}</style>

            {/* Header */}
            <div className="research-header">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6C47FF] to-[#9333EA] flex items-center justify-center">
                        <Scale className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-foreground">Legal Research</h1>
                        <p className="text-xs text-muted-foreground">Indian laws, acts, sections & compliance</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowHistory(!showHistory)}
                        className="gap-2"
                    >
                        <History className="w-4 h-4" />
                        History
                    </Button>
                </div>
            </div>

            {/* Main Content */}
            <div className="research-main">
                {/* Topics Sidebar */}
                <div className="topics-sidebar">
                    <div className="topics-sidebar-header">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search topics..."
                                className="w-full h-9 pl-9 pr-3 text-sm border border-border rounded-lg bg-background"
                            />
                        </div>
                    </div>
                    <div className="topics-list">
                        {LEGAL_TOPICS.map(topic => {
                            const Icon = topic.icon;
                            return (
                                <div
                                    key={topic.id}
                                    className={cn(
                                        "topic-item",
                                        selectedTopic?.id === topic.id && "active"
                                    )}
                                    onClick={() => handleTopicSelect(topic)}
                                >
                                    <div className="topic-icon">
                                        <Icon className="w-4 h-4" />
                                    </div>
                                    <div className="topic-content">
                                        <h4>{topic.name}</h4>
                                        <p>{topic.description}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Chat Area */}
                <div className="chat-area">
                    {messages.length === 0 ? (
                        <>
                            {/* Welcome Screen */}
                            <div className="chat-container">
                                <div className="chat-welcome">
                                    <div className="chat-welcome-icon">
                                        <BookOpen className="w-8 h-8 text-white" />
                                    </div>
                                    <h2>Research Indian Legal Topics</h2>
                                    <p>
                                        Ask questions about laws, acts, sections, and compliance requirements.
                                        Get AI-powered answers with citations and practical guidance.
                                    </p>

                                    {selectedTopic ? (
                                        <div className="suggested-questions">
                                            {getSuggestedQuestions(selectedTopic.id).map((suggestion, idx) => (
                                                <button
                                                    key={idx}
                                                    className="suggestion-chip"
                                                    onClick={() => handleSuggestionClick(suggestion)}
                                                >
                                                    <Lightbulb className="w-3 h-3" />
                                                    {suggestion}
                                                </button>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="suggested-questions">
                                            {[
                                                "What is Section 73 of GST?",
                                                "How to calculate gratuity?",
                                                "PF contribution rates",
                                                "Notice period for termination",
                                                "Maternity leave entitlements"
                                            ].map((suggestion, idx) => (
                                                <button
                                                    key={idx}
                                                    className="suggestion-chip"
                                                    onClick={() => handleSuggestionClick(suggestion)}
                                                >
                                                    <Lightbulb className="w-3 h-3" />
                                                    {suggestion}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    ) : (
                        /* Message List */
                        <div className="chat-container">
                            <div className="message-list">
                                {messages.map(message => {
                                    if (message.role === "user") {
                                        return (
                                            <div key={message.id} className="user-message">
                                                <div className="user-message-bubble">
                                                    {message.content}
                                                </div>
                                            </div>
                                        );
                                    }

                                    return (
                                        <div key={message.id} className="ai-message">
                                            <div className="ai-avatar">
                                                <Sparkles className="w-4 h-4" />
                                            </div>
                                            <div className="ai-message-content">
                                                {message.response && (
                                                    <ResearchResponseCard
                                                        response={message.response}
                                                        onCopy={copyToClipboard}
                                                    />
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}

                                {isLoading && (
                                    <div className="ai-message">
                                        <div className="ai-avatar">
                                            <Sparkles className="w-4 h-4" />
                                        </div>
                                        <div className="ai-message-content">
                                            <div className="typing-indicator">
                                                <div className="typing-dot" />
                                                <div className="typing-dot" />
                                                <div className="typing-dot" />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div ref={chatEndRef} />
                            </div>
                        </div>
                    )}

                    {/* Input Area */}
                    <div className="input-area">
                        <div className="input-container">
                            <div className="query-input">
                                <input
                                    type="text"
                                    placeholder={selectedTopic
                                        ? `Ask about ${selectedTopic.name}...`
                                        : "Ask about any Indian law, section, or compliance topic..."}
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && handleSendQuery()}
                                />
                                <span className="query-hint">
                                    Press Enter to send • Get instant answers with citations
                                </span>
                            </div>
                            <button
                                className="send-btn"
                                onClick={handleSendQuery}
                                disabled={!inputValue.trim() || isLoading}
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ============================================================================
// RESEARCH RESPONSE CARD COMPONENT
// ============================================================================

function ResearchResponseCard({
    response,
    onCopy
}: {
    response: ResearchResponse;
    onCopy: (text: string) => void;
}) {
    return (
        <div>
            {/* Summary */}
            <div className="response-section">
                <div className="response-summary">
                    {response.summary}
                </div>
            </div>

            {/* Relevant Law */}
            <div className="response-section">
                <div className="response-label">
                    <Scale className="w-3 h-3" />
                    Relevant Law
                </div>
                <div className="response-law">
                    <FileText className="w-3 h-3" />
                    {response.relevantLaw}
                </div>
            </div>

            {/* Explanation */}
            <div className="response-section">
                <div className="response-label">
                    <BookOpen className="w-3 h-3" />
                    Explanation
                </div>
                <div className="response-content">
                    {response.explanation}
                </div>
            </div>

            {/* Example */}
            {response.example && (
                <div className="response-section">
                    <div className="response-label">
                        <Lightbulb className="w-3 h-3" />
                        Practical Example
                    </div>
                    <div className="response-example">
                        {response.example}
                    </div>
                </div>
            )}

            {/* Business Impact */}
            {response.businessImpact && (
                <div className="response-section">
                    <div className="response-label">
                        <AlertCircle className="w-3 h-3" />
                        Business Impact
                    </div>
                    <div className="response-impact">
                        {response.businessImpact}
                    </div>
                </div>
            )}

            {/* Action Items */}
            {response.actionItems && response.actionItems.length > 0 && (
                <div className="response-section">
                    <div className="response-label">
                        <CheckCircle2 className="w-3 h-3" />
                        Action Items
                    </div>
                    <div className="action-items">
                        {response.actionItems.map((item, idx) => (
                            <div key={idx} className="action-item">
                                <div className="action-item-icon">
                                    {idx + 1}
                                </div>
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Related Sections */}
            {response.relatedSections && response.relatedSections.length > 0 && (
                <div className="response-section">
                    <div className="response-label">
                        <ArrowUpRight className="w-3 h-3" />
                        Related Sections
                    </div>
                    <div className="related-sections">
                        {response.relatedSections.map((section, idx) => (
                            <span key={idx} className="related-chip">
                                {section}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Cases */}
            {response.cases && response.cases.length > 0 && (
                <div className="response-section">
                    <div className="response-label">
                        <Scale className="w-3 h-3" />
                        Relevant Cases
                    </div>
                    <div className="cases-list">
                        {response.cases.map((legalCase, idx) => (
                            <div key={idx} className="case-item">
                                <div className="case-title">{legalCase.title}</div>
                                <div className="case-citation">
                                    {legalCase.citation} • {legalCase.court} • {legalCase.year}
                                </div>
                                <div className="case-summary">{legalCase.summary}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Footer Actions */}
            <div className="response-actions">
                <button className="action-btn">
                    <Copy className="w-3 h-3" />
                    Copy
                </button>
                <button className="action-btn">
                    <Bookmark className="w-3 h-3" />
                    Save
                </button>
                <button className="action-btn">
                    <ExternalLink className="w-3 h-3" />
                    View Source
                </button>
                <div className="flex-1" />
                <span className={cn(
                    "confidence-badge",
                    response.confidence === "high" && "confidence-high",
                    response.confidence === "medium" && "confidence-medium",
                    response.confidence === "low" && "confidence-low"
                )}>
                    {response.confidence} confidence
                </span>
            </div>
        </div>
    );
}
