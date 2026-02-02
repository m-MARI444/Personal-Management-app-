import Link from 'next/link';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { Plus } from 'lucide-react';

async function getProjects(userId: string) {
    return await prisma.project.findMany({
        where: {
            OR: [
                { ownerId: userId },
                { members: { some: { userId } } }
            ]
        },
        include: {
            owner: true,
            _count: {
                select: { tasks: true, members: true }
            }
        },
        orderBy: { updatedAt: 'desc' }
    });
}

export default async function DashboardPage() {
    const session = await getSession();
    const projects = await getProjects(session.user.id);

    // Calculate mock stats for UI demonstration
    const totalProjects = projects.length;
    const totalTasks = projects.reduce((acc, p) => acc + p._count.tasks, 0);
    const totalMembers = projects.reduce((acc, p) => acc + p._count.members, 0);

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
                    <p className="text-muted-foreground mt-1">
                        Welcome back, {session.user.name}
                    </p>
                </div>
                <Link href="/projects/new" className="btn btn-primary shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all">
                    <Plus className="w-5 h-5 mr-2" />
                    New Project
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card p-6 flex flex-col justify-between hover:shadow-md transition-all">
                    <span className="text-sm font-medium text-muted-foreground">Total Projects</span>
                    <span className="text-3xl font-bold mt-2 text-foreground">{totalProjects}</span>
                </div>
                <div className="card p-6 flex flex-col justify-between hover:shadow-md transition-all">
                    <span className="text-sm font-medium text-muted-foreground">Assigned Tasks</span>
                    <span className="text-3xl font-bold mt-2 text-foreground">{totalTasks}</span>
                </div>
                <div className="card p-6 flex flex-col justify-between hover:shadow-md transition-all">
                    <span className="text-sm font-medium text-muted-foreground">Team Collaborators</span>
                    <span className="text-3xl font-bold mt-2 text-foreground">{totalMembers}</span>
                </div>
            </div>

            <div>
                <h2 className="text-xl font-semibold mb-6 text-foreground">Your Projects</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {projects.map((project) => (
                        <Link
                            key={project.id}
                            href={`/projects/${project.id}`}
                            className="block group"
                        >
                            <div className="card h-full p-6 transition-all hover:-translate-y-1 hover:shadow-lg border border-border group-hover:border-primary/50 bg-card">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                        {project.name.charAt(0)}
                                    </div>
                                    {project.ownerId === session.user.id && (
                                        <span className="px-2 py-1 rounded-md text-xs font-medium bg-muted text-muted-foreground border border-border">
                                            Owner
                                        </span>
                                    )}
                                </div>

                                <h3 className="font-bold text-lg text-card-foreground group-hover:text-primary transition-colors mb-2">
                                    {project.name}
                                </h3>
                                <p className="text-sm text-muted-foreground line-clamp-2 mb-6 h-10">
                                    {project.description || 'No description provided.'}
                                </p>

                                <div className="flex items-center justify-between text-sm pt-4 border-t border-border text-muted-foreground">
                                    <span>{project._count.tasks} Tasks</span>
                                    <span>{project._count.members} Members</span>
                                </div>
                            </div>
                        </Link>
                    ))}

                    {projects.length === 0 && (
                        <div className="col-span-full py-16 text-center border-2 border-dashed border-border rounded-2xl bg-muted/50">
                            <div className="mx-auto w-12 h-12 bg-background rounded-full flex items-center justify-center mb-4 shadow-sm">
                                <Plus className="w-6 h-6 text-muted-foreground" />
                            </div>
                            <h3 className="text-lg font-medium text-foreground">No projects found</h3>
                            <p className="text-muted-foreground mt-1 mb-4">
                                Create your first project to get started.
                            </p>
                            <Link href="/projects/new" className="btn btn-primary">
                                Create Project
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
