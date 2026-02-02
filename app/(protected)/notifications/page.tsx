import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import Link from 'next/link';


async function getNotifications(userId: string) {
    return await prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
    });
}

export default async function NotificationsPage() {
    const session = await getSession();
    const notifications = await getNotifications(session.user.id);

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold">Notifications</h1>

            <div className="space-y-4">
                {notifications.map((notif) => (
                    <div key={notif.id} className={`card p-4 ${!notif.read ? 'bg-blue-50 border-blue-100' : ''}`}>
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm">
                                    {notif.message}
                                </p>
                                <span className="text-xs text-muted-foreground mt-1 block">
                                    {new Date(notif.createdAt).toLocaleDateString()} {new Date(notif.createdAt).toLocaleTimeString()}
                                </span>
                            </div>
                            {notif.type !== 'INFO' && notif.resourceId && (
                                <Link
                                    href={
                                        notif.type === 'COMMENT' ? `/projects/some/tasks/${notif.resourceId}` : // Just link to dashboard if complex
                                            `/dashboard`
                                    }
                                    className="text-sm text-blue-600 hover:underline"
                                >
                                    View
                                </Link>
                            )}
                        </div>
                    </div>
                ))}
                {notifications.length === 0 && (
                    <p className="text-muted-foreground">No notifications.</p>
                )}
            </div>
        </div>
    );
}
