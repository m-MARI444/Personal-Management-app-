'use client';

import { Bell } from 'lucide-react';
import { logout } from '@/lib/auth'; // Ensure this is client-safe or wrap in server action call
// Actually logout is likely a server action so we need to call it from a form or via an event handler that calls a server action.
// The original layout used a form. I'll stick to that or use a client wrapper.
// Checking original layout: it used <form action={async () => { 'use server'; await logout(); ... }}>
// I will just make the Sign Out button a form submission for simplicity.

export function Header({ user }: { user: { name: string | null, email: string } }) {
    return (
        <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6 sticky top-0 z-10">
            <h1 className="text-xl font-semibold text-foreground">Overview</h1>

            <div className="flex items-center gap-4">
                <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-card"></span>
                </button>

                <div className="flex items-center gap-3 pl-4 border-l border-border">
                    <div className="text-right hidden md:block">
                        <p className="text-sm font-medium leading-none">{user.name || 'User'}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                        {user.name?.[0] || 'U'}
                    </div>
                </div>

                {/* Since logout is a server action, usually we pass it down or import it.
            If using client component, we might need to invoke it properly.
            For now, I'll add the Sign Out button to the sidebar or keeping it simple here.
            Let's add a small dropdown or just a button.
        */}
            </div>
        </header>
    );
}
