import { getSession } from '@/lib/auth';
import { ProfileForm } from './profile-form';
import { Bell, Moon, Shield } from 'lucide-react';

export default async function SettingsPage() {
    const session = await getSession();
    // In a real app we might fetch fresh user data here if session is stale, 
    // but for now session user data is enough or we cold fetch from DB.
    // Let's assume session is consistent enough or we rely on revalidatePath.

    return (
        <div className="space-y-6 max-w-4xl">
            <h2 className="text-3xl font-bold tracking-tight text-foreground">Settings</h2>

            <div className="grid gap-6">
                {/* Profile Section */}
                <ProfileForm user={session.user} />

                {/* Appearance Section (Mock) */}
                <div className="card p-6">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="p-3 bg-purple-100 text-purple-600 rounded-full">
                            <Moon className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-foreground">Appearance</h3>
                            <p className="text-sm text-muted-foreground">Customize how the app looks</p>
                        </div>
                    </div>

                    <div className="flex items-center justify-between py-2">
                        <div>
                            <p className="font-medium">Dark Mode</p>
                            <p className="text-sm text-muted-foreground">Switch between light and dark themes</p>
                        </div>
                        <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200">
                            <span className="sr-only">Enable dark mode</span>
                            <span className="translate-x-1 inline-block h-4 w-4 transform rounded-full bg-white transition" />
                        </button>
                    </div>
                </div>

                {/* Notifications Section (Mock) */}
                <div className="card p-6">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="p-3 bg-orange-100 text-orange-600 rounded-full">
                            <Bell className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-foreground">Notifications</h3>
                            <p className="text-sm text-muted-foreground">Manage your email preferences</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-medium">Project Updates</p>
                                <p className="text-sm text-muted-foreground">Receive emails about project activity</p>
                            </div>
                            <input type="checkbox" className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" defaultChecked />
                        </div>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-medium">Task Assignments</p>
                                <p className="text-sm text-muted-foreground">Receive emails when assigned to tasks</p>
                            </div>
                            <input type="checkbox" className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" defaultChecked />
                        </div>
                    </div>
                </div>

                {/* Security Section (Mock) */}
                <div className="card p-6">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="p-3 bg-red-100 text-red-600 rounded-full">
                            <Shield className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-foreground">Security</h3>
                            <p className="text-sm text-muted-foreground">Manage your password and security</p>
                        </div>
                    </div>

                    <button className="btn btn-outline w-full sm:w-auto text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300">
                        Change Password
                    </button>
                </div>
            </div>
        </div>
    );
}
