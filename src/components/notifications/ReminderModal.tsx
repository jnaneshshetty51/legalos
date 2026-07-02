"use client";

import React, { useState } from "react";
import { Calendar, Clock, Bell, BellOff, Repeat, AlertTriangle, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { ReminderTiming, REMINDER_TIMING_LABELS } from "@/lib/notifications";

interface Notification {
    id: string;
    title: string;
    message: string;
    type: string;
    priority?: string;
}

interface ReminderModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    notification: Notification | null;
    onSave: (reminder: {
        title: string;
        dueDate: Date;
        timings: ReminderTiming[];
        notes?: string;
    }) => void;
}

export function ReminderModal({ open, onOpenChange, notification, onSave }: ReminderModalProps) {
    const [title, setTitle] = useState(notification?.title || "");
    const [dueDate, setDueDate] = useState("");
    const [dueTime, setDueTime] = useState("09:00");
    const [selectedTimings, setSelectedTimings] = useState<ReminderTiming[]>([
        "7_days",
        "3_days",
        "1_day",
        "on_due_date",
    ]);
    const [notes, setNotes] = useState("");
    const [repeatEnabled, setRepeatEnabled] = useState(false);
    const [repeatInterval, setRepeatInterval] = useState<"daily" | "weekly" | "monthly">("monthly");

    React.useEffect(() => {
        if (notification) {
            setTitle(notification.title);
        }
    }, [notification]);

    const toggleTiming = (timing: ReminderTiming) => {
        setSelectedTimings((prev) =>
            prev.includes(timing) ? prev.filter((t) => t !== timing) : [...prev, timing]
        );
    };

    const handleSave = () => {
        if (!dueDate || selectedTimings.length === 0) return;

        const dueDateObj = new Date(`${dueDate}T${dueTime}`);
        onSave({
            title,
            dueDate: dueDateObj,
            timings: selectedTimings,
            notes,
        });
    };

    const allTimings: ReminderTiming[] = [
        "30_days",
        "15_days",
        "7_days",
        "3_days",
        "1_day",
        "on_due_date",
        "overdue",
    ];

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Bell className="h-5 w-5" />
                        Set Reminder
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Title */}
                    <div>
                        <label className="text-sm font-medium">Reminder Title</label>
                        <Input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="What do you need to remember?"
                            className="mt-1"
                        />
                    </div>

                    {/* Due Date & Time */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                Due Date
                            </label>
                            <Input
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                Time
                            </label>
                            <Input
                                type="time"
                                value={dueTime}
                                onChange={(e) => setDueTime(e.target.value)}
                                className="mt-1"
                            />
                        </div>
                    </div>

                    {/* Reminder Timings */}
                    <div>
                        <label className="text-sm font-medium mb-3 block">Remind Me</label>
                        <div className="grid grid-cols-2 gap-2">
                            {allTimings.map((timing) => (
                                <label
                                    key={timing}
                                    className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${selectedTimings.includes(timing)
                                            ? "bg-primary/10 border-primary"
                                            : "hover:bg-muted"
                                        }`}
                                >
                                    <Checkbox
                                        checked={selectedTimings.includes(timing)}
                                        onCheckedChange={() => toggleTiming(timing)}
                                    />
                                    <span className="text-sm">{REMINDER_TIMING_LABELS[timing]}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Indian Compliance Quick Actions */}
                    <div>
                        <label className="text-sm font-medium mb-3 block">Indian Compliance Deadlines</label>
                        <div className="flex flex-wrap gap-2">
                            {[
                                { label: "GST (20th)", timing: "15_days" as ReminderTiming, day: 20 },
                                { label: "TDS (7th)", timing: "3_days" as ReminderTiming, day: 7 },
                                { label: "PF (15th)", timing: "7_days" as ReminderTiming, day: 15 },
                                { label: "ROC (Aug 29)", timing: "30_days" as ReminderTiming, day: 29 },
                            ].map((preset) => (
                                <Button
                                    key={preset.label}
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        // Calculate next occurrence
                                        const now = new Date();
                                        let targetDate = new Date(now.getFullYear(), now.getMonth(), preset.day);
                                        if (targetDate <= now) {
                                            targetDate = new Date(now.getFullYear(), now.getMonth() + 1, preset.day);
                                        }
                                        setDueDate(targetDate.toISOString().split("T")[0]);
                                        setSelectedTimings([preset.timing]);
                                    }}
                                >
                                    {preset.label}
                                </Button>
                            ))}
                        </div>
                    </div>

                    {/* Repeat */}
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                            <Repeat className="h-5 w-5 text-muted-foreground" />
                            <div>
                                <p className="font-medium">Repeat</p>
                                <p className="text-sm text-muted-foreground">For recurring reminders</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                checked={repeatEnabled}
                                onCheckedChange={(checked) => setRepeatEnabled(checked as boolean)}
                            />
                            {repeatEnabled && (
                                <select
                                    value={repeatInterval}
                                    onChange={(e) => setRepeatInterval(e.target.value as typeof repeatInterval)}
                                    className="ml-2 px-2 py-1 border rounded text-sm"
                                >
                                    <option value="daily">Daily</option>
                                    <option value="weekly">Weekly</option>
                                    <option value="monthly">Monthly</option>
                                </select>
                            )}
                        </div>
                    </div>

                    {/* Notes */}
                    <div>
                        <label className="text-sm font-medium">Notes (optional)</label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Add any additional notes..."
                            className="w-full mt-1 p-3 rounded-lg border min-h-[80px] resize-y"
                        />
                    </div>

                    {/* Warning */}
                    {notification?.priority === "high" && (
                        <div className="flex items-start gap-3 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                            <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0" />
                            <div className="text-sm">
                                <p className="font-medium text-yellow-900">High Priority Item</p>
                                <p className="text-yellow-700">
                                    This is marked as high priority. We recommend setting multiple reminders.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSave}
                        disabled={!title || !dueDate || selectedTimings.length === 0}
                    >
                        <Check className="h-4 w-4 mr-2" />
                        Save Reminder
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
