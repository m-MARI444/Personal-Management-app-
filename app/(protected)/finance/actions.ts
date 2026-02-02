'use server';

import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function addTransaction(formData: FormData) {
    const session = await getSession();
    if (!session) return { error: 'Unauthorized' };

    const amount = parseFloat(formData.get('amount') as string);
    const type = formData.get('type') as string;
    const category = formData.get('category') as string;
    const description = formData.get('description') as string;

    if (isNaN(amount) || !type || !category || !description) {
        return { error: 'Invalid input' };
    }

    try {
        await prisma.financialTransaction.create({
            data: {
                amount,
                type,
                category,
                description,
                userId: session.user.id,
                // For now we don't link to a project, but we could add a select input for it
            }
        });
        revalidatePath('/finance');
        return { success: true };
    } catch (error) {
        return { error: 'Failed to create transaction' };
    }
}

export async function deleteTransaction(id: string) {
    const session = await getSession();
    if (!session) return { error: 'Unauthorized' };

    try {
        await prisma.financialTransaction.delete({
            where: { id }
        });
        revalidatePath('/finance');
        return { success: true };
    } catch (error) {
        return { error: 'Failed to delete transaction' };
    }
}
