import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getSession, decrypt } from '@/lib/auth';

export default async function InvitePage({ params }: { params: { token: string } }) {
    const session = await getSession();
    if (!session) {
        redirect('/login?callback=' + encodeURIComponent(`/invite/${params.token}`));
    }

    try {
        const payload = await decrypt(params.token);
        if (!payload || payload.type !== 'invite') throw new Error('Invalid token');

        // Add user to project
        await prisma.projectMember.create({
            data: {
                userId: session.user.id,
                projectId: payload.projectId,
                role: payload.role
            }
        });

        redirect(`/projects/${payload.projectId}`);
    } catch (error) {
        console.error(error);
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="card max-w-md p-6 text-center">
                    <h1 className="text-xl font-bold text-red-600 mb-2">Invitation Failed</h1>
                    <p>The invitation link is invalid or expired. Or you are already a member.</p>
                </div>
            </div>
        );
    }
}
