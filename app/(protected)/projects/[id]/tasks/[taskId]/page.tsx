import { notFound } from 'next/navigation';

import { getSession } from '@/lib/auth';
import Link from 'next/link';
import { ArrowLeft, Clock, Paperclip, Send } from 'lucide-react';
// useState removed 
// I need to make this a Server Component and a Client Component for the form.

// Let's make the main page a Server Component.
// And CommentForm a client component.

import { prisma } from '@/lib/db';

async function getTask(id: string) {
    return await prisma.task.findUnique({
        where: { id },
        include: {
            assignee: true,
            project: true,
            attachments: true,
            comments: {
                include: { user: true },
                orderBy: { createdAt: 'asc' }
            }
        }
    });
}

// Client component for form
import CommentSection from './CommentSection';

export default async function TaskDetailPage({ params }: { params: { id: string; taskId: string } }) {
    const session = await getSession(); // Just to verify auth
    const task = await getTask(params.taskId);

    if (!task) notFound();

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <Link
                href={`/projects/${params.id}`}
                className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Project
            </Link>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                    <div className="card p-6">
                        <h1 className="text-2xl font-bold mb-2">{task.title}</h1>
                        <div className="flex gap-2 mb-4">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${task.priority === 'HIGH' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                                }`}>
                                {task.priority}
                            </span>
                            <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-semibold">
                                {task.status}
                            </span>
                        </div>
                        <p className="whitespace-pre-wrap text-gray-700">{task.description}</p>
                    </div>

                    <div className="card p-6">
                        <h3 className="font-semibold mb-4 flex items-center">
                            <Paperclip className="w-4 h-4 mr-2" />
                            Attachments
                        </h3>
                        {task.attachments.length > 0 ? (
                            <ul className="space-y-2">
                                {task.attachments.map(att => (
                                    <li key={att.id}>
                                        <a href={att.url} target="_blank" className="text-blue-600 hover:underline flex items-center">
                                            {att.name}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-muted-foreground">No attachments</p>
                        )}
                    </div>

                    <CommentSection taskId={task.id} initialComments={task.comments} currentUser={session.user} />
                </div>

                <div className="space-y-6">
                    <div className="card p-4">
                        <h3 className="font-semibold text-sm text-muted-foreground uppercase mb-3">Details</h3>

                        <div className="space-y-3 text-sm">
                            <div>
                                <span className="block text-muted-foreground">Assignee</span>
                                <div className="flex items-center mt-1">
                                    <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center mr-2 text-xs">
                                        {task.assignee?.name?.[0] || '?'}
                                    </div>
                                    {task.assignee?.name || 'Unassigned'}
                                </div>
                            </div>

                            <div>
                                <span className="block text-muted-foreground">Deadline</span>
                                <div className="flex items-center mt-1">
                                    <Clock className="w-4 h-4 mr-2 text-gray-400" />
                                    {task.deadline ? new Date(task.deadline).toLocaleDateString() : 'None'}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
