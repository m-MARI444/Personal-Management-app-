import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { Sidebar } from '@/components/layout/sidebar';
import { Header } from '@/components/layout/header';

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getSession();
    if (!session) {
        redirect('/login');
    }

    return (
        <div className="flex min-h-screen bg-background text-foreground">
            {/* Sidebar - Always visible for now to ensure user sees it */}
            <div className="flex-none transition-all duration-300 ease-in-out">
                <Sidebar />
            </div>

            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                <Header user={session.user} />
                <main className="flex-1 overflow-y-auto p-6 md:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
