'use server';

import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function updateProfile(formData: FormData) {
    const session = await getSession();
    if (!session) return { error: 'Unauthorized' };

    const name = formData.get('name') as string;

    if (!name || name.trim().length === 0) {
        return { error: 'Name is required' };
    }

    try {
        await prisma.user.update({
            where: { id: session.user.id },
            data: { name }
        });

        revalidatePath('/settings');
        revalidatePath('/dashboard');
        return { success: true };
    } catch (error) {
        return { error: 'Failed to update profile' };
    }
}
