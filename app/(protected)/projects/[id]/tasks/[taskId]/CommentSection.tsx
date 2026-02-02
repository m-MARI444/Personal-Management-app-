'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';

export default function CommentSection({ taskId, initialComments, currentUser }: any) {
    const [comments, setComments] = useState(initialComments);
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!content.trim()) return;
        setLoading(true);

        try {
            const res = await fetch('/api/comments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ taskId, content })
            });
            if (res.ok) {
                const newComment = await res.json();
                // Optimistic update or just append response
                setComments([...comments, newComment]);
                setContent('');
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="card p-6">
            <h3 className="font-semibold mb-4">Comments</h3>

            <div className="space-y-6 mb-6">
                {comments.map((comment: any) => (
                    <div key={comment.id} className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-sm font-medium shrink-0">
                            {comment.user.name?.[0]}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-medium text-sm">{comment.user.name}</span>
                                <span className="text-xs text-muted-foreground">
                                    {new Date(comment.createdAt).toLocaleTimeString()}
                                </span>
                            </div>
                            <p className="text-sm mt-1 text-gray-700">{comment.content}</p>
                        </div>
                    </div>
                ))}
                {comments.length === 0 && (
                    <p className="text-sm text-muted-foreground italic">No comments yet.</p>
                )}
            </div>

            <form onSubmit={handleSubmit} className="relative">
                <textarea
                    className="input h-auto min-h-[80px] py-3 pr-10 resize-none"
                    placeholder="Write a comment... use @ to mention"
                    value={content}
                    onChange={e => setContent(e.target.value)}
                />
                <button
                    type="submit"
                    disabled={loading || !content.trim()}
                    className="absolute bottom-3 right-3 p-1 rounded hover:bg-gray-100 text-blue-600 disabled:opacity-50"
                >
                    <Send className="w-5 h-5" />
                </button>
            </form>
        </div>
    );
}
