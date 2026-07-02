"use client";

import React, { useState, useRef, useEffect } from "react";
import {
    Bell, BellOff, Check, CheckCheck, Settings, AlertTriangle, FileText,
    PenTool, Users, CheckCircle, AlertCircle, Clock, X, ChevronRight, Filter
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Notification, NotificationType, getNotificationIcon } from "@/lib/notifications";

interface NotificationBellProps {
    userId?: string;
}

const MOCK_NOTIFICATIONS: Notification[] = [
    {
        id: "notif_1",
        userId: "user_1",
        companyId: "company_1",
        type: "compliance",
        title: "GST Filing Due Soon",
        message: "GSTR-1 filing for March 2024 is due in 3 days",
        read: false,
        archived: false,
        actionUrl: "/compliance",
        actionLabel: "View",
        priority: "high",
        createdAt: new Date(Date.now() - 1000 * 60 * 30), // 30 mins ago
    },
    {
        id: "notif_2",
        userId: "user_1",
        companyId: "company_1",
        type: "contract",
        title: "Contract Expiring",
        message: "NDA with TechCorp expires in 15 days",
        read: false,
        archived: false,
        actionUrl: "/contracts/sig_1",
        actionLabel: "View",
        priority: "medium",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    },
    {
        id: "notif_3",
        userId: "user_1",
        companyId: "company_1",
        type: "signature",
        title: "Signature Requested",
        message: "You have been requested to sign Service Agreement",
        read: false,
        archived: false,
        actionUrl: "/signatures",
        actionLabel: "Sign Now",
        priority: "high",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5), // 5 hours ago
    },
    {
        id: "notif_4",
        userId: "user_1",
        companyId: "company_1",
        type: "team",
        title: "Team Invitation",
        message: "You have been invited to join LegalOS as Admin",
        read: true,
        archived: false,
        actionUrl: "/settings/team",
        actionLabel: "View",
        priority: "low",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    },
    {
        id: "notif_5",
        userId: "user_1",
        companyId: "company_1",
        type: "approval",
        title: "Approval Required",
        message: "Contract 'Vendor Agreement' requires your approval",
        read: true,
        archived: false,
        actionUrl: "/contracts/approval",
        actionLabel: "Approve",
        priority: "medium",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48), // 2 days ago
    },
];

const TYPE_CONFIG: Record<NotificationType, { icon: React.ReactNode; color: string; bgColor: string }> = {
    compliance: { icon: <AlertTriangle className="h-4 w-4" />, color: "text-yellow-600", bgColor: "bg-yellow-500/10" },
    contract: { icon: <FileText className="h-4 w-4" />, color: "text-blue-600", bgColor: "bg-blue-500/10" },
    signature: { icon: <PenTool className="h-4 w-4" />, color: "text-purple-600", bgColor: "bg-purple-500/10" },
    team: { icon: <Users className="h-4 w-4" />, color: "text-green-600", bgColor: "bg-green-500/10" },
    approval: { icon: <CheckCircle className="h-4 w-4" />, color: "text-orange-600", bgColor: "bg-orange-500/10" },
    system: { icon: <Bell className="h-4 w-4" />, color: "text-gray-600", bgColor: "bg-gray-500/10" },
};

export function NotificationBell({ userId }: NotificationBellProps) {
    const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
    const [isOpen, setIsOpen] = useState(false);
    const [filter, setFilter] = useState<NotificationType | "all">("all");
    const dropdownRef = useRef<HTMLDivElement>(null);

    const unreadCount = notifications.filter((n) => !n.read && !n.archived).length;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen]);

    const markAsRead = (id: string) => {
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true, readAt: new Date() } : n))
        );
    };

    const markAllAsRead = () => {
        setNotifications((prev) =>
            prev.map((n) => ({ ...n, read: true, readAt: new Date() }))
        );
    };

    const archiveNotification = (id: string) => {
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, archived: true } : n))
        );
    };

    const filteredNotifications = notifications
        .filter((n) => !n.archived)
        .filter((n) => filter === "all" || n.type === filter)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const formatTime = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - new Date(date).getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;
        return new Date(date).toLocaleDateString("en-IN");
    };

    return (
        <div className="notification-bell relative" ref={dropdownRef}>
            <Button
                variant="ghost"
                size="sm"
                className="relative"
                onClick={() => setIsOpen(!isOpen)}
            >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-medium">
                        {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                )}
            </Button>

            {isOpen && (
                <div className="absolute right-0 top-full mt-2 w-96 bg-background border rounded-lg shadow-lg z-50">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b">
                        <div className="flex items-center gap-2">
                            <h3 className="font-semibold">Notifications</h3>
                            {unreadCount > 0 && (
                                <Badge variant="secondary">{unreadCount} new</Badge>
                            )}
                        </div>
                        <div className="flex items-center gap-1">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={markAllAsRead}
                                disabled={unreadCount === 0}
                            >
                                <CheckCheck className="h-4 w-4 mr-1" />
                                Mark all read
                            </Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    render={
                                        <Button variant="ghost" size="sm">
                                            <Settings className="h-4 w-4" />
                                        </Button>
                                    }
                                />
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem>
                                        <Bell className="h-4 w-4 mr-2" />
                                        Notification Settings
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                        <BellOff className="h-4 w-4 mr-2" />
                                        Mute All
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex items-center gap-1 p-2 border-b bg-muted/30">
                        <Button
                            variant={filter === "all" ? "default" : "ghost"}
                            size="sm"
                            onClick={() => setFilter("all")}
                        >
                            All
                        </Button>
                        {(["compliance", "contract", "signature", "approval"] as NotificationType[]).map((type) => (
                            <Button
                                key={type}
                                variant={filter === type ? "default" : "ghost"}
                                size="sm"
                                onClick={() => setFilter(type)}
                                className="capitalize"
                            >
                                {type}
                            </Button>
                        ))}
                    </div>

                    {/* Notifications List */}
                    <ScrollArea className="max-h-96">
                        {filteredNotifications.length === 0 ? (
                            <div className="p-8 text-center">
                                <Bell className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                                <p className="text-muted-foreground">No notifications</p>
                            </div>
                        ) : (
                            <div className="divide-y">
                                {filteredNotifications.map((notification) => {
                                    const config = TYPE_CONFIG[notification.type];
                                    return (
                                        <div
                                            key={notification.id}
                                            className={`flex items-start gap-3 p-4 hover:bg-muted/50 transition-colors ${!notification.read ? "bg-primary/5" : ""
                                                }`}
                                            onClick={() => markAsRead(notification.id)}
                                        >
                                            <div className={`p-2 rounded-full ${config.bgColor}`}>
                                                {config.icon}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <p className="font-medium text-sm">{notification.title}</p>
                                                        <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                                                            {notification.message}
                                                        </p>
                                                    </div>
                                                    {!notification.read && (
                                                        <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2 mt-2">
                                                    <span className="text-xs text-muted-foreground">
                                                        {formatTime(notification.createdAt)}
                                                    </span>
                                                    {notification.priority === "high" && (
                                                        <Badge variant="outline" className="text-xs bg-red-500/10 text-red-600 border-red-500/20">
                                                            Urgent
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="flex-shrink-0"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    archiveNotification(notification.id);
                                                }}
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </ScrollArea>

                    {/* Footer */}
                    <div className="p-3 border-t bg-muted/30">
                        <Button
                            variant="ghost"
                            className="w-full justify-between"
                            render={
                                <a href="/notifications">
                                    View all notifications
                                    <ChevronRight className="h-4 w-4" />
                                </a>
                            }
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
