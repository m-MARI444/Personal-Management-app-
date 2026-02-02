'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, UserPlus } from 'lucide-react';

export default function ProjectSettingsPage() {
    const params = useParams();
    const [email, setEmail] = useState('');
    const [role, setRole] = useState('VIEW');
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState('');

    async function handleInvite(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setMsg('');

        try {
            const res = await fetch('/api/projects/invite', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectId: params.id, email, role })
            });
            if (!res.ok) throw new Error('Failed to send invite');
            setMsg('Invitation sent!');
            setEmail('');
        } catch (err: any) {
            setMsg(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <Link
                href={`/projects/${params.id}`}
                className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Project
            </Link>

            <div className="card">
                <div className="card-header">
                    <h2 className="text-xl font-bold">Project Settings</h2>
                </div>
                <div className="card-content">
                    <h3 className="text-lg font-medium mb-4">Invite Members</h3>
                    <form onSubmit={handleInvite} className="flex gap-4 items-end">
                        <div className="space-y-2 flex-1">
                            <label className="text-sm font-medium">Email Address</label>
                            <input
                                type="email"
                                className="input"
                                required
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="colleague@example.com"
                            />
                        </div>
                        <div className="space-y-2 w-32">
                            <label className="text-sm font-medium">Role</label>
                            <select
                                className="input"
                                value={role}
                                onChange={e => setRole(e.target.value)}
                            >
                                <option value="VIEW">Viewer</option>
                                <option value="EDITOR">Editor</option>
                                <option value="ADMIN">Admin</option>
                            </select>
                        </div>
                        <button type="submit" disabled={loading} className="btn btn-primary mb-[1px]">
                            {loading ? 'Sending...' : 'Send Invite'}
                        </button>
                    </form>
                    {msg && <p className="mt-2 text-sm text-blue-600">{msg}</p>}
                </div>
            </div>
        </div>
    );
}
