// Share Report Component - Share and export review reports
'use client';

import React, { useState } from 'react';
import {
    X, Copy, Mail, Link2, Shield, Clock, Users,
    Check, Eye, Lock, ExternalLink, Send, Share2
} from 'lucide-react';

interface ShareReportProps {
    reportName: string;
    onClose: () => void;
    onShare?: (options: ShareOptions) => void;
}

interface ShareOptions {
    type: 'email' | 'link' | 'team';
    recipients?: string[];
    permissions: 'view' | 'comment' | 'edit';
    expiresIn?: number;
    requirePassword: boolean;
}

export default function ShareReport({ reportName, onClose, onShare }: ShareReportProps) {
    const [activeTab, setActiveTab] = useState<'email' | 'link' | 'team'>('email');
    const [emailInput, setEmailInput] = useState('');
    const [emails, setEmails] = useState<string[]>([]);
    const [permissions, setPermissions] = useState<'view' | 'comment' | 'edit'>('view');
    const [expiresIn, setExpiresIn] = useState<number>(7);
    const [requirePassword, setRequirePassword] = useState(false);
    const [password, setPassword] = useState('');
    const [shareLink, setShareLink] = useState('https://legalos.app/r/abc123xyz');
    const [copied, setCopied] = useState(false);
    const [teamMembers] = useState([
        { id: '1', name: 'Priya Sharma', email: 'priya@company.com', role: 'Legal Counsel' },
        { id: '2', name: 'Rahul Verma', email: 'rahul@company.com', role: 'Contract Manager' },
        { id: '3', name: 'Anita Desai', email: 'anita@company.com', role: 'Compliance Officer' }
    ]);
    const [selectedTeam, setSelectedTeam] = useState<string[]>([]);

    const handleAddEmail = () => {
        if (emailInput && emailInput.includes('@')) {
            setEmails([...emails, emailInput]);
            setEmailInput('');
        }
    };

    const handleRemoveEmail = (email: string) => {
        setEmails(emails.filter(e => e !== email));
    };

    const handleCopyLink = () => {
        navigator.clipboard.writeText(shareLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleSendEmail = () => {
        onShare?.({
            type: 'email',
            recipients: emails,
            permissions,
            expiresIn,
            requirePassword,
        });
        onClose();
    };

    const handleShareLink = () => {
        onShare?.({
            type: 'link',
            permissions,
            expiresIn,
            requirePassword,
        });
    };

    const handleShareTeam = () => {
        onShare?.({
            type: 'team',
            recipients: selectedTeam,
            permissions,
            expiresIn,
            requirePassword,
        });
        onClose();
    };

    const toggleTeamMember = (id: string) => {
        if (selectedTeam.includes(id)) {
            setSelectedTeam(selectedTeam.filter(t => t !== id));
        } else {
            setSelectedTeam([...selectedTeam, id]);
        }
    };

    return (
        <>
            <style>{`
        .share-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 24px;
        }

        .share-modal {
          background: white;
          border-radius: 20px;
          width: 100%;
          max-width: 560px;
          max-height: 90vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        }

        .share-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 24px;
          border-bottom: 1px solid #e0e0e0;
        }

        .share-title {
          font-size: 18px;
          font-weight: 600;
          color: #1a1a1a;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .share-close {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: 10px;
          border: none;
          background: #f5f5f5;
          cursor: pointer;
          color: #666;
          transition: all 0.2s;
        }

        .share-close:hover {
          background: #e0e0e0;
          color: #333;
        }

        .share-tabs {
          display: flex;
          padding: 0 24px;
          border-bottom: 1px solid #e0e0e0;
          background: #fafafa;
        }

        .share-tab {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 14px 20px;
          border: none;
          background: transparent;
          font-size: 13px;
          font-weight: 500;
          color: #666;
          cursor: pointer;
          border-bottom: 2px solid transparent;
          transition: all 0.2s;
        }

        .share-tab.active {
          color: #6366f1;
          border-bottom-color: #6366f1;
        }

        .share-tab:hover:not(.active) {
          color: #333;
        }

        .share-body {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
        }

        .share-section {
          margin-bottom: 20px;
        }

        .share-section:last-child {
          margin-bottom: 0;
        }

        .share-label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: #333;
          margin-bottom: 8px;
        }

        .share-input-group {
          display: flex;
          gap: 8px;
        }

        .share-input {
          flex: 1;
          padding: 10px 14px;
          border: 1px solid #e0e0e0;
          border-radius: 10px;
          font-size: 14px;
          transition: border-color 0.2s;
        }

        .share-input:focus {
          outline: none;
          border-color: #6366f1;
        }

        .share-input-btn {
          padding: 10px 16px;
          background: #f5f5f5;
          border: 1px solid #e0e0e0;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 500;
          color: #333;
          cursor: pointer;
          transition: all 0.2s;
        }

        .share-input-btn:hover {
          background: #e0e0e0;
        }

        .share-email-list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 12px;
        }

        .share-email-chip {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 10px;
          background: #f0f0ff;
          border-radius: 20px;
          font-size: 13px;
          color: #6366f1;
        }

        .share-email-chip button {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          border: none;
          background: transparent;
          cursor: pointer;
          color: #6366f1;
          padding: 0;
        }

        .share-email-chip button:hover {
          background: rgba(99, 102, 241, 0.2);
        }

        .share-team-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .share-team-member {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          background: #f9f9f9;
          border-radius: 10px;
          cursor: pointer;
          transition: background 0.2s;
        }

        .share-team-member:hover {
          background: #f0f0f0;
        }

        .share-team-member.selected {
          background: #f0f0ff;
        }

        .share-team-checkbox {
          width: 20px;
          height: 20px;
          border: 2px solid #d0d0d0;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.2s;
        }

        .share-team-member.selected .share-team-checkbox {
          background: #6366f1;
          border-color: #6366f1;
          color: white;
        }

        .share-team-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 13px;
          font-weight: 600;
        }

        .share-team-info {
          flex: 1;
        }

        .share-team-name {
          font-size: 14px;
          font-weight: 500;
          color: #1a1a1a;
        }

        .share-team-role {
          font-size: 12px;
          color: #666;
        }

        .share-permissions {
          display: flex;
          gap: 8px;
        }

        .share-permission-btn {
          flex: 1;
          padding: 10px;
          border: 1px solid #e0e0e0;
          border-radius: 10px;
          background: white;
          font-size: 13px;
          font-weight: 500;
          color: #666;
          cursor: pointer;
          transition: all 0.2s;
          text-align: center;
        }

        .share-permission-btn.active {
          background: #f0f0ff;
          border-color: #6366f1;
          color: #6366f1;
        }

        .share-permission-btn:hover:not(.active) {
          background: #f5f5f5;
        }

        .share-permission-icon {
          display: block;
          margin: 0 auto 4px;
        }

        .share-link-box {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px;
          background: #f5f5f5;
          border-radius: 10px;
        }

        .share-link-text {
          flex: 1;
          font-size: 13px;
          color: #333;
          font-family: monospace;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .share-link-btn {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 8px 12px;
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 500;
          color: #333;
          cursor: pointer;
          transition: all 0.2s;
        }

        .share-link-btn:hover {
          background: #f5f5f5;
        }

        .share-link-btn.copied {
          background: #dcfce7;
          border-color: #16a34a;
          color: #16a34a;
        }

        .share-toggle {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px;
          background: #f9f9f9;
          border-radius: 10px;
        }

        .share-toggle-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #333;
        }

        .share-toggle-switch {
          width: 44px;
          height: 24px;
          background: #d0d0d0;
          border-radius: 12px;
          position: relative;
          cursor: pointer;
          transition: background 0.2s;
        }

        .share-toggle-switch.active {
          background: #6366f1;
        }

        .share-toggle-switch::after {
          content: '';
          position: absolute;
          top: 2px;
          left: 2px;
          width: 20px;
          height: 20px;
          background: white;
          border-radius: 50%;
          transition: transform 0.2s;
        }

        .share-toggle-switch.active::after {
          transform: translateX(20px);
        }

        .share-footer {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          padding: 20px 24px;
          border-top: 1px solid #e0e0e0;
          background: #fafafa;
        }

        .share-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        .share-btn-secondary {
          background: white;
          border: 1px solid #e0e0e0;
          color: #333;
        }

        .share-btn-secondary:hover {
          background: #f5f5f5;
        }

        .share-btn-primary {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          border: none;
          color: white;
        }

        .share-btn-primary:hover {
          opacity: 0.9;
        }

        .share-btn-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>

            <div className="share-overlay" onClick={onClose}>
                <div className="share-modal" onClick={(e) => e.stopPropagation()}>
                    <div className="share-header">
                        <h2 className="share-title">
                            <Share2 size={20} />
                            Share Report
                        </h2>
                        <button className="share-close" onClick={onClose}>
                            <X size={18} />
                        </button>
                    </div>

                    <div className="share-tabs">
                        <button
                            className={`share-tab ${activeTab === 'email' ? 'active' : ''}`}
                            onClick={() => setActiveTab('email')}
                        >
                            <Mail size={14} />
                            Email
                        </button>
                        <button
                            className={`share-tab ${activeTab === 'link' ? 'active' : ''}`}
                            onClick={() => setActiveTab('link')}
                        >
                            <Link2 size={14} />
                            Link
                        </button>
                        <button
                            className={`share-tab ${activeTab === 'team' ? 'active' : ''}`}
                            onClick={() => setActiveTab('team')}
                        >
                            <Users size={14} />
                            Team
                        </button>
                    </div>

                    <div className="share-body">
                        {activeTab === 'email' && (
                            <>
                                <div className="share-section">
                                    <label className="share-label">Recipients</label>
                                    <div className="share-input-group">
                                        <input
                                            type="email"
                                            className="share-input"
                                            placeholder="Enter email address"
                                            value={emailInput}
                                            onChange={(e) => setEmailInput(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleAddEmail()}
                                        />
                                        <button className="share-input-btn" onClick={handleAddEmail}>
                                            Add
                                        </button>
                                    </div>
                                    {emails.length > 0 && (
                                        <div className="share-email-list">
                                            {emails.map(email => (
                                                <div key={email} className="share-email-chip">
                                                    {email}
                                                    <button onClick={() => handleRemoveEmail(email)}>
                                                        <X size={12} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="share-section">
                                    <label className="share-label">Permissions</label>
                                    <div className="share-permissions">
                                        <button
                                            className={`share-permission-btn ${permissions === 'view' ? 'active' : ''}`}
                                            onClick={() => setPermissions('view')}
                                        >
                                            <Eye size={16} className="share-permission-icon" />
                                            View Only
                                        </button>
                                        <button
                                            className={`share-permission-btn ${permissions === 'comment' ? 'active' : ''}`}
                                            onClick={() => setPermissions('comment')}
                                        >
                                            <Mail size={16} className="share-permission-icon" />
                                            Comment
                                        </button>
                                        <button
                                            className={`share-permission-btn ${permissions === 'edit' ? 'active' : ''}`}
                                            onClick={() => setPermissions('edit')}
                                        >
                                            <Shield size={16} className="share-permission-icon" />
                                            Edit
                                        </button>
                                    </div>
                                </div>

                                <div className="share-section">
                                    <div className="share-toggle">
                                        <div className="share-toggle-label">
                                            <Lock size={14} />
                                            Require password
                                        </div>
                                        <div
                                            className={`share-toggle-switch ${requirePassword ? 'active' : ''}`}
                                            onClick={() => setRequirePassword(!requirePassword)}
                                        />
                                    </div>
                                </div>

                                <div className="share-section">
                                    <label className="share-label">Link expires in</label>
                                    <div className="share-permissions">
                                        {[1, 7, 30, 90].map(days => (
                                            <button
                                                key={days}
                                                className={`share-permission-btn ${expiresIn === days ? 'active' : ''}`}
                                                onClick={() => setExpiresIn(days)}
                                            >
                                                {days === 1 ? '1 day' : `${days} days`}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === 'link' && (
                            <>
                                <div className="share-section">
                                    <div className="share-link-box">
                                        <span className="share-link-text">{shareLink}</span>
                                        <button
                                            className={`share-link-btn ${copied ? 'copied' : ''}`}
                                            onClick={handleCopyLink}
                                        >
                                            {copied ? <Check size={14} /> : <Copy size={14} />}
                                            {copied ? 'Copied!' : 'Copy'}
                                        </button>
                                    </div>
                                </div>

                                <div className="share-section">
                                    <label className="share-label">Permissions</label>
                                    <div className="share-permissions">
                                        <button
                                            className={`share-permission-btn ${permissions === 'view' ? 'active' : ''}`}
                                            onClick={() => setPermissions('view')}
                                        >
                                            <Eye size={16} className="share-permission-icon" />
                                            View Only
                                        </button>
                                        <button
                                            className={`share-permission-btn ${permissions === 'comment' ? 'active' : ''}`}
                                            onClick={() => setPermissions('comment')}
                                        >
                                            <Mail size={16} className="share-permission-icon" />
                                            Comment
                                        </button>
                                        <button
                                            className={`share-permission-btn ${permissions === 'edit' ? 'active' : ''}`}
                                            onClick={() => setPermissions('edit')}
                                        >
                                            <Shield size={16} className="share-permission-icon" />
                                            Edit
                                        </button>
                                    </div>
                                </div>

                                <div className="share-section">
                                    <div className="share-toggle">
                                        <div className="share-toggle-label">
                                            <Lock size={14} />
                                            Require password
                                        </div>
                                        <div
                                            className={`share-toggle-switch ${requirePassword ? 'active' : ''}`}
                                            onClick={() => setRequirePassword(!requirePassword)}
                                        />
                                    </div>
                                </div>

                                <div className="share-section">
                                    <label className="share-label">Link expires in</label>
                                    <div className="share-permissions">
                                        {[1, 7, 30, 90].map(days => (
                                            <button
                                                key={days}
                                                className={`share-permission-btn ${expiresIn === days ? 'active' : ''}`}
                                                onClick={() => setExpiresIn(days)}
                                            >
                                                {days === 1 ? '1 day' : `${days} days`}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === 'team' && (
                            <>
                                <div className="share-section">
                                    <label className="share-label">Team Members</label>
                                    <div className="share-team-list">
                                        {teamMembers.map(member => (
                                            <div
                                                key={member.id}
                                                className={`share-team-member ${selectedTeam.includes(member.id) ? 'selected' : ''}`}
                                                onClick={() => toggleTeamMember(member.id)}
                                            >
                                                <div className="share-team-checkbox">
                                                    {selectedTeam.includes(member.id) && <Check size={12} />}
                                                </div>
                                                <div className="share-team-avatar">
                                                    {member.name.split(' ').map(n => n[0]).join('')}
                                                </div>
                                                <div className="share-team-info">
                                                    <div className="share-team-name">{member.name}</div>
                                                    <div className="share-team-role">{member.role}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="share-section">
                                    <label className="share-label">Permissions</label>
                                    <div className="share-permissions">
                                        <button
                                            className={`share-permission-btn ${permissions === 'view' ? 'active' : ''}`}
                                            onClick={() => setPermissions('view')}
                                        >
                                            <Eye size={16} className="share-permission-icon" />
                                            View Only
                                        </button>
                                        <button
                                            className={`share-permission-btn ${permissions === 'comment' ? 'active' : ''}`}
                                            onClick={() => setPermissions('comment')}
                                        >
                                            <Mail size={16} className="share-permission-icon" />
                                            Comment
                                        </button>
                                        <button
                                            className={`share-permission-btn ${permissions === 'edit' ? 'active' : ''}`}
                                            onClick={() => setPermissions('edit')}
                                        >
                                            <Shield size={16} className="share-permission-icon" />
                                            Edit
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>

                    <div className="share-footer">
                        <button className="share-btn share-btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button
                            className="share-btn share-btn-primary"
                            disabled={
                                (activeTab === 'email' && emails.length === 0) ||
                                (activeTab === 'team' && selectedTeam.length === 0)
                            }
                            onClick={activeTab === 'team' ? handleShareTeam : handleShareLink}
                        >
                            <Send size={16} />
                            Share
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}
