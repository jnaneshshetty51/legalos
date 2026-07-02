"use client";

import React, { useState } from "react";
import {
    Bell, BellOff, Check, CheckCheck, Settings, AlertTriangle, FileText,
    PenTool, Users, CheckCircle, AlertCircle, Clock, X, Filter, Search,
    Trash2, Archive, MoreVertical, Calendar, Plus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ReminderModal } from "@/components/notifications/ReminderModal";
import { NotificationType, Notification } from "@/lib/notifications";

interface NotificationWithReminder extends Notification {
    hasReminder?: boolean;
    reminderDate?: Date;
}

const MOCK_NOTIFICATIONS: NotificationWithReminder[] = [
    {
        id: "notif_1",
        userId: "user_1",
        companyId: "company_1",
        type: "compliance",
        title: "GST Filing Due Soon",
        message: "GSTR-1 filing for March 2024 is due in 3 days. Please ensure all invoices are uploaded and reconciled.",
        read: false,
        archived: false,
        actionUrl: "/compliance",
        actionLabel: "View",
        priority: "high",
        createdAt: new Date(Date.now() - 1000 * 60 * 30),
        hasReminder: true,
        reminderDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3),
    },
    {
        id: "notif_2",
        userId: "user_1",
        companyId: "company_1",
        type: "contract",
        title: "Contract Expiring",
        message: "NDA with TechCorp India Pvt Ltd expires in 15 days. Consider initiating renewal discussions.",
        read: false,
        archived: false,
        actionUrl: "/contracts",
        priority: "medium",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
    },
    {
        id: "notif_3",
        userId: "user_1",
        companyId: "company_1",
        type: "signature",
        title: "Signature Requested",
        message: "You have been requested to sign the Service Agreement with CloudServe Technologies. Review and sign at your earliest convenience.",
        read: false,
        archived: false,
        actionUrl: "/signatures",
        actionLabel: "Sign Now",
        priority: "high",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
    },
    {
        id: "notif_4",
        userId: "user_1",
        companyId: "company_1",
        type: "approval",
        title: "Approval Required",
        message: "Contract 'Vendor Agreement - Logistics Partner' requires your approval before it can be sent for signature.",
        read: true,
        archived: false,
        actionUrl: "/contracts/approval",
        actionLabel: "Review",
        priority: "medium",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
    },
    {
        id: "notif_5",
        userId: "user_1",
        companyId: "company_1",
        type: "team",
        title: "Team Invitation Accepted",
        message: "Sneha Gupta has accepted your invitation and joined the team as Legal.",
        read: true,
        archived: false,
        actionUrl: "/settings/team",
        priority: "low",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
    },
    {
        id: "notif_6",
        userId: "user_1",
        companyId: "company_1",
        type: "compliance",
        title: "TDS Deposit Due",
        message: "Monthly TDS deposit for February 2024 is due in 5 days.",
        read: true,
        archived: false,
        actionUrl: "/compliance",
        priority: "medium",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72),
    },
    {
        id: "notif_7",
        userId: "user_1",
        companyId: "company_1",
        type: "contract",
        title: "Contract Signed",
        message: "Employment contract with Rahul Mehta has been fully executed by all parties.",
        read: true,
        archived: false,
        actionUrl: "/contracts",
        priority: "low",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 96),
    },
    {
        id: "notif_8",
        userId: "user_1",
        companyId: "company_1",
        type: "system",
        title: "System Update Complete",
        message: "LegalOS has been updated to version 2.1.0 with new features and improvements.",
        read: true,
        archived: false,
        priority: "low",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 120),
    },
];

const TYPE_CONFIG: Record<NotificationType, { icon: React.ReactNode; color: string; bgColor: string; label: string }> = {
    compliance: { icon: <AlertTriangle className="h-4 w-4" />, color: "text-yellow-600", bgColor: "bg-yellow-500/10", label: "Compliance" },
    contract: { icon: <FileText className="h-4 w-4" />, color: "text-blue-600", bgColor: "bg-blue-500/10", label: "Contract" },
    signature: { icon: <PenTool className="h-4 w-4" />, color: "text-purple-600", bgColor: "bg-purple-500/10", label: "Signature" },
    team: { icon: <Users className="h-4 w-4" />, color: "text-green-600", bgColor: "bg-green-500/10", label: "Team" },
    approval: { icon: <CheckCircle className="h-4 w-4" />, color: "text-orange-600", bgColor: "bg-orange-500/10", label: "Approval" },
    system: { icon: <Bell className="h-4 w-4" />, color: "text-gray-600", bgColor: "bg-gray-500/10", label: "System" },
};

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<NotificationWithReminder[]>(MOCK_NOTIFICATIONS);
    const [searchQuery, setSearchQuery] = useState("");
    const [typeFilter, setTypeFilter] = useState<NotificationType | "all">("all");
    const [statusFilter, setStatusFilter] = useState<"all" | "unread">("all");
    const [showReminderModal, setShowReminderModal] = useState(false);
    const [selectedNotification, setSelectedNotification] = useState<NotificationWithReminder | null>(null);

    const unreadCount = notifications.filter((n) => !n.read && !n.archived).length;

    const filteredNotifications = notifications
        .filter((n) => !n.archived)
        .filter((n) => typeFilter === "all" || n.type === typeFilter)
        .filter((n) => statusFilter === "all" || !n.read)
        .filter(
            (n) =>
                n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                n.message.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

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

    const deleteNotification = (id: string) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
    };

    const formatTime = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - new Date(date).getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (minutes < 60) return `${minutes} minutes ago`;
        if (hours < 24) return `${hours} hours ago`;
        if (days < 7) return `${days} days ago`;
        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const handleSetReminder = (notification: NotificationWithReminder) => {
        setSelectedNotification(notification);
        setShowReminderModal(true);
    };

    return (
        <div className="notifications-page p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Notifications</h1>
                    <p className="text-muted-foreground">
                        {unreadCount > 0
                            ? `You have ${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}`
                            : "You're all caught up!"}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={markAllAsRead} disabled={unreadCount === 0}>
                        <CheckCheck className="h-4 w-4 mr-2" />
                        Mark All Read
                    </Button>
                    <Button variant="outline">
                        <Settings className="h-4 w-4 mr-2" />
                        Settings
                    </Button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4">
                {Object.entries(TYPE_CONFIG).map(([type, config]) => {
                    const count = notifications.filter((n) => n.type === type && !n.read && !n.archived).length;
                    return (
                        <Card
                            key={type}
                            className={`p-4 cursor-pointer transition-colors ${typeFilter === type ? "ring-2 ring-primary" : ""
                                }`}
                            onClick={() => setTypeFilter(typeFilter === type ? "all" : (type as NotificationType))}
                        >
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg ${config.bgColor}`}>{config.icon}</div>
                                <div>
                                    <p className="text-2xl font-bold">{count}</p>
                                    <p className="text-sm text-muted-foreground">{config.label}</p>
                                </div>
                            </div>
                        </Card>
                    );
                })}
            </div>

            {/* Filters */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search notifications..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 w-64"
                        />
                    </div>
                    <Button
                        variant={statusFilter === "all" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setStatusFilter("all")}
                    >
                        All
                    </Button>
                    <Button
                        variant={statusFilter === "unread" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setStatusFilter("unread")}
                    >
                        Unread
                    </Button>
                </div>
                <Button variant="outline" onClick={() => setTypeFilter("all")}>
                    <Filter className="h-4 w-4 mr-2" />
                    Clear Filters
                </Button>
            </div>

            {/* Notifications List */}
            <div className="space-y-2">
                {filteredNotifications.length === 0 ? (
                    <Card className="p-12 text-center">
                        <Bell className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                        <h3 className="font-semibold text-lg mb-2">No notifications found</h3>
                        <p className="text-muted-foreground">
                            {searchQuery || typeFilter !== "all" || statusFilter !== "all"
                                ? "Try adjusting your filters"
                                : "You're all caught up!"}
                        </p>
                    </Card>
                ) : (
                    filteredNotifications.map((notification) => {
                        const config = TYPE_CONFIG[notification.type];
                        return (
                            <Card
                                key={notification.id}
                                className={`p-4 hover:bg-muted/50 transition-colors ${!notification.read ? "border-l-4 border-l-primary" : ""
                                    }`}
                            >
                                <div className="flex items-start gap-4">
                                    <div className={`p-2 rounded-lg ${config.bgColor} flex-shrink-0`}>
                                        {config.icon}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="font-medium">{notification.title}</h3>
                                                    {!notification.read && (
                                                        <div className="w-2 h-2 rounded-full bg-primary" />
                                                    )}
                                                </div>
                                                <p className="text-sm text-muted-foreground mt-1">
                                                    {notification.message}
                                                </p>
                                                <div className="flex items-center gap-3 mt-2">
                                                    <span className="text-xs text-muted-foreground">
                                                        {formatTime(notification.createdAt)}
                                                    </span>
                                                    {notification.priority === "high" && (
                                                        <Badge variant="outline" className="text-xs bg-red-500/10 text-red-600 border-red-500/20">
                                                            High Priority
                                                        </Badge>
                                                    )}
                                                    {notification.hasReminder && (
                                                        <Badge variant="outline" className="text-xs bg-blue-500/10 text-blue-600 border-blue-500/20">
                                                            <Calendar className="h-3 w-3 mr-1" />
                                                            Reminder Set
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 flex-shrink-0">
                                                {!notification.read && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => markAsRead(notification.id)}
                                                        title="Mark as read"
                                                    >
                                                        <Check className="h-4 w-4" />
                                                    </Button>
                                                )}
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleSetReminder(notification)}
                                                    title="Set reminder"
                                                >
                                                    <Calendar className="h-4 w-4" />
                                                </Button>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        render={
                                                            <Button variant="ghost" size="sm">
                                                                <MoreVertical className="h-4 w-4" />
                                                            </Button>
                                                        }
                                                    />
                                                    <DropdownMenuContent align="end">
                                                        {notification.actionUrl && (
                                                            <DropdownMenuItem
                                                                render={<a href={notification.actionUrl} />}
                                                            >
                                                                {notification.actionLabel || "View"}
                                                            </DropdownMenuItem>
                                                        )}
                                                        <DropdownMenuItem onClick={() => markAsRead(notification.id)}>
                                                            <Check className="h-4 w-4 mr-2" />
                                                            Mark as Read
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => archiveNotification(notification.id)}>
                                                            <Archive className="h-4 w-4 mr-2" />
                                                            Archive
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            className="text-destructive"
                                                            onClick={() => deleteNotification(notification.id)}
                                                        >
                                                            <Trash2 className="h-4 w-4 mr-2" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        );
                    })
                )}
            </div>

            {/* Reminder Modal */}
            <ReminderModal
                open={showReminderModal}
                onOpenChange={setShowReminderModal}
                notification={selectedNotification}
                onSave={(reminder) => {
                    console.log("Saving reminder:", reminder);
                    setShowReminderModal(false);
                }}
            />
        </div>
    );
}
