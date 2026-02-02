'use client';

import { useState } from 'react';
import { updateProfile } from './actions';
import { Save, User } from 'lucide-react';

export function ProfileForm({
    user
}: {
    user: { id: string; name: string | null; email: string }
}) {
    const [isPending, setIsPending] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    async function clientAction(formData: FormData) {
        setIsPending(true);
        setMessage(null);

        const result = await updateProfile(formData);
        setIsPending(false);

        if (result?.success) {
            setMessage({ type: 'success', text: 'Profile updated successfully' });
        } else if (result?.error) {
            setMessage({ type: 'error', text: result.error });
        }
    }

    return (
        <div className="card p-6">
            <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-primary/10 rounded-full text-primary">
                    <User className="w-6 h-6" />
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-foreground">Profile Information</h3>
                    <p className="text-sm text-muted-foreground">Update your account details</p>
                </div>
            </div>

            <form action={clientAction} className="space-y-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium">Email</label>
                    <input
                        type="email"
                        value={user.email}
                        disabled
                        className="input w-full bg-muted/50 text-muted-foreground cursor-not-allowed"
                    />
                    <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium">Display Name</label>
                    <input
                        type="text"
                        name="name"
                        defaultValue={user.name || ''}
                        required
                        className="input w-full"
                        placeholder="Your Name"
                    />
                </div>

                {message && (
                    <div className={`p-3 rounded-md text-sm ${message.type === 'success' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                        }`}>
                        {message.text}
                    </div>
                )}

                <div className="pt-2">
                    <button type="submit" disabled={isPending} className="btn btn-primary">
                        <Save className="w-4 h-4 mr-2" />
                        {isPending ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    );
}
