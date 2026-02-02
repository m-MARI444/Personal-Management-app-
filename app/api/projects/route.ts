import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(request: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { name, description, deadline } = await request.json();

        if (!name) {
            return NextResponse.json(
                { error: 'Project name is required' },
                { status: 400 }
            );
        }

        const project = await prisma.project.create({
            data: {
                name,
                description,
                deadline: deadline ? new Date(deadline) : null,
                ownerId: session.user.id,
                members: {
                    create: {
                        userId: session.user.id,
                        role: 'ADMIN',
                    }
                }
            },
        });

        return NextResponse.json(project);
    } catch (error) {
        console.error('Project create error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
