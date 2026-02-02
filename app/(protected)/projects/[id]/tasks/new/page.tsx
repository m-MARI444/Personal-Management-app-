'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Upload, X } from 'lucide-react';

export default function NewTaskPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [files, setFiles] = useState<{ name: string, url: string }[]>([]);
    const [uploading, setUploading] = useState(false);
    const [members, setMembers] = useState<any[]>([]);

    useEffect(() => {
        // Fetch members for assignee dropdown
        // Implementing inline here or via separate API. 
        // For now, let's just make it a text or basic fetch if we had a members API.
        // Skip for simplicity or fetch project details again? 
        // TODO: Ideally fetch members from /api/projects/:id/members
    }, [params.id]);

    async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
        if (!e.target.files?.length) return;
        setUploading(true);

        const formData = new FormData();
        formData.append('file', e.target.files[0]);

        try {
            const res = await fetch('/api/upload', {
                method: 'POST',
                body: formData
            });
            if (!res.ok) throw new Error('Upload failed');
            const data = await res.json();
            setFiles([...files, data]);
        } catch (err) {
            console.error(err);
        } finally {
            setUploading(false);
        }
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError('');

        const formData = new FormData(e.currentTarget);
        const data = {
            title: formData.get('title'),
            description: formData.get('description'),
            priority: formData.get('priority'),
            deadline: formData.get('deadline'),
            assigneeId: formData.get('assigneeId'), // Logic to populate this needed
            projectId: params.id,
            attachments: files
        };

        try {
            const res = await fetch('/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (!res.ok) {
                throw new Error('Failed to create task');
            }

            router.push(`/projects/${params.id}`);
            router.refresh();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="max-w-2xl mx-auto">
            <Link
                href={`/projects/${params.id}`}
                className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6"
            >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Project
            </Link>

            <div className="card">
                <div className="card-header">
                    <h1 className="text-2xl font-bold">Create New Task</h1>
                </div>
                <div className="card-content">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label htmlFor="title" className="text-sm font-medium">Task Title</label>
                            <input
                                id="title"
                                name="title"
                                required
                                className="input"
                                placeholder="Fix navigation bug"
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="description" className="text-sm font-medium">Description</label>
                            <textarea
                                id="description"
                                name="description"
                                className="input min-h-[100px] py-2"
                                placeholder="Describe the task..."
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label htmlFor="priority" className="text-sm font-medium">Priority</label>
                                <select id="priority" name="priority" className="input">
                                    <option value="LOW">Low</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="HIGH">High</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="deadline" className="text-sm font-medium">Deadline</label>
                                <input
                                    id="deadline"
                                    name="deadline"
                                    type="date"
                                    className="input"
                                />
                            </div>
                        </div>

                        {/* Attachments */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Attachments</label>
                            <div className="flex items-center gap-4">
                                <label className="btn btn-outline btn-sm cursor-pointer">
                                    <Upload className="w-4 h-4 mr-2" />
                                    Upload File
                                    <input type="file" className="hidden" onChange={handleFileUpload} disabled={uploading} />
                                </label>
                                {uploading && <span className="text-sm text-muted-foreground">Uploading...</span>}
                            </div>

                            {files.length > 0 && (
                                <ul className="mt-2 space-y-1">
                                    {files.map((file, idx) => (
                                        <li key={idx} className="text-sm flex items-center gap-2 bg-gray-50 p-2 rounded">
                                            <span className="truncate flex-1">{file.name}</span>
                                            <button type="button" onClick={() => setFiles(files.filter((_, i) => i !== idx))}>
                                                <X className="w-3 h-3 text-muted-foreground hover:text-red-500" />
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        {error && (
                            <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
                                {error}
                            </div>
                        )}

                        <div className="flex justify-end gap-4 pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn btn-primary"
                            >
                                {loading ? 'Creating...' : 'Create Task'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
