import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession, encrypt } from '@/lib/auth';
import { sendEmail } from '@/lib/email';

export async function POST(request: Request) {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { projectId, email, role } = await request.json();

        const project = await prisma.project.findUnique({ where: { id: projectId } });
        if (!project || project.ownerId !== session.user.id) {
            // Only owner can invite for now (simplification)
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Generate invite token (simple JWT)
        const token = await encrypt({ projectId, email, role, type: 'invite' });
        const inviteLink = `http://localhost:3000/invite/${token}`;

        await sendEmail(
            email,
            `Invitation to join ${project.name}`,
            `You have been invited to join <b>${project.name}</b> as <b>${role}</b>.<br>Click here to join: <a href="${inviteLink}">${inviteLink}</a>`
        );

        return NextResponse.json({ message: 'Invitation sent' });
    } catch (error) {
        console.error('Invite error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
