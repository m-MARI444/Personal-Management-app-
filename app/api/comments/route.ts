import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(request: Request) {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { taskId, content } = await request.json();

        const comment = await prisma.comment.create({
            data: {
                content,
                taskId,
                userId: session.user.id
            },
            include: { user: true }
        });

        // Handle mentions
        const mentionRegex = /@(\w+)/g;
        const mentions = content.match(mentionRegex);

        if (mentions) {
            // Find users by name (simplification, ideally use IDs or unique handles)
            // For now, we'll skip complex lookup and just notify if we find exact name match in project members?
            // Or just notify the task assignee if different.
        }

        // Notify task assignee if not self
        const task = await prisma.task.findUnique({ where: { id: taskId } });
        if (task && task.assigneeId && task.assigneeId !== session.user.id) {
            await prisma.notification.create({
                data: {
                    userId: task.assigneeId,
                    type: 'COMMENT',
                    message: `${session.user.name} commented on ${task.title}`,
                    resourceId: taskId
                }
            });
        }

        return NextResponse.json(comment);
    } catch (error) {
        console.error('Comment error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
