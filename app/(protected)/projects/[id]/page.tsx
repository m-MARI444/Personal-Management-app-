import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import Link from 'next/link';
import { Settings, Users, CheckSquare, Plus } from 'lucide-react';

async function getProject(id: string, userId: string) {
    const project = await prisma.project.findUnique({
        where: { id },
        include: {
            owner: true,
            members: {
                include: { user: true }
            },
            tasks: {
                include: {
                    assignee: true,
                    _count: { select: { comments: true, attachments: true } }
                },
                orderBy: { createdAt: 'desc' }
            }
        }
    });

    if (!project) return null;

    // Check access
    const isMember = project.members.some(m => m.userId === userId) || project.ownerId === userId;
    if (!isMember) return null;

    return project;
}

export default async function ProjectPage({ params }: { params: { id: string } }) {
    const session = await getSession();
    const project = await getProject(params.id, session.user.id);

    if (!project) {
        notFound();
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">{project.name}</h1>
                    <p className="text-muted-foreground mt-1">{project.description}</p>
                </div>
                <div className="flex items-center gap-2">
                    {/* Settings button, Invite button etc. */}
                    <Link href={`/projects/${project.id}/settings`} className="btn btn-outline">
                        <Settings className="w-4 h-4 mr-2" />
                        Settings
                    </Link>
                </div>
            </div>

            <div className="flex gap-6 border-b">
                <button className="pb-3 border-b-2 border-primary font-medium text-sm">
                    Tasks
                </button>
                <button className="pb-3 border-b-2 border-transparent text-muted-foreground font-medium text-sm hover:text-foreground">
                    Members
                </button>
                <button className="pb-3 border-b-2 border-transparent text-muted-foreground font-medium text-sm hover:text-foreground">
                    Files
                </button>
            </div>

            <div>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold flex items-center">
                        <CheckSquare className="w-5 h-5 mr-2" />
                        Tasks ({project.tasks.length})
                    </h2>
                    <Link href={`/projects/${project.id}/tasks/new`} className="btn btn-primary btn-sm">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Task
                    </Link>
                </div>

                <div className="space-y-4">
                    {project.tasks.map(task => (
                        <div key={task.id} className="card p-4 hover:shadow-md transition-all border border-transparent hover:border-gray-100 group">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-semibold text-gray-900 group-hover:text-primary transition-colors">
                                            {task.title}
                                        </h3>
                                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${task.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                                                task.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' :
                                                    'bg-gray-100 text-gray-700'
                                            }`}>
                                            {task.status.replace('_', ' ')}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                                        {task.assignee ? (
                                            <span className="flex items-center gap-1.5 text-xs font-medium text-gray-700 bg-gray-50 px-2 py-1 rounded-md">
                                                <div className="w-4 h-4 rounded-full bg-blue-200 text-blue-700 flex items-center justify-center text-[9px]">
                                                    {task.assignee.name?.[0] || 'U'}
                                                </div>
                                                {task.assignee.name}
                                            </span>
                                        ) : (
                                            <span className="text-xs text-gray-400 italic">Unassigned</span>
                                        )}

                                        {task.deadline && (
                                            <span className={`text-xs flex items-center gap-1 ${new Date(task.deadline) < new Date() && task.status !== 'COMPLETED'
                                                    ? 'text-red-500 font-medium'
                                                    : 'text-gray-500'
                                                }`}>
                                                {new Date(task.deadline) < new Date() && task.status !== 'COMPLETED' ? 'Overdue: ' : 'Due: '}
                                                {new Date(task.deadline).toLocaleDateString()}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 text-gray-400">
                                    {/* Placeholder for future actions */}
                                </div>
                            </div>
                        </div>
                    ))}

                    {project.tasks.length === 0 && (
                        <div className="text-center py-16 text-muted-foreground border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
                            <CheckSquare className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                            <p className="font-medium">No tasks yet</p>
                            <p className="text-sm mt-1">Create a task to get things moving.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
