import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(request: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { projectId, title, description, priority, assigneeId, deadline, attachments } = body;

        // Verify membership
        const membership = await prisma.projectMember.findUnique({
            where: {
                userId_projectId: { userId: session.user.id, projectId: projectId }
            }
        });

        // Also check owner
        const project = await prisma.project.findUnique({ where: { id: projectId } });
        const isOwner = project?.ownerId === session.user.id;

        if (!membership && !isOwner) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Allow editors/admins/owners to create tasks
        // If simple member is Viewer, they shouldn't create. 
        // Assuming 'VIEW' role cannot create.
        if (membership?.role === 'VIEW' && !isOwner) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const task = await prisma.task.create({
            data: {
                title,
                description,
                status: 'TODO',
                priority,
                deadline: deadline ? new Date(deadline) : null,
                projectId,
                assigneeId: assigneeId || null,
                attachments: {
                    create: attachments?.map((a: any) => ({
                        name: a.name,
                        url: a.url
                    }))
                }
            }
        });

        return NextResponse.json(task);
    } catch (error) {
        console.error('Create task error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
