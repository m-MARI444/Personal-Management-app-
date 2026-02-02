import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { deleteTransaction } from './actions';
import { AddTransactionForm } from './add-transaction-form';
import { TrendingUp, TrendingDown, DollarSign, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { revalidatePath } from 'next/cache';

// Define transaction interface
interface Transaction {
    id: string;
    amount: number;
    type: string; // INCOME | EXPENSE
    category: string;
    description: string;
    date: Date;
}

async function getTransactions(userId: string): Promise<Transaction[]> {
    const rawTransactions = await prisma.financialTransaction.findMany({
        where: { userId },
        orderBy: { date: 'desc' },
        take: 20
    });
    // Ensure types match if DB returns something slightly different, though it should match.
    return rawTransactions as Transaction[];
}

export default async function FinancePage() {
    const session = await getSession();
    if (!session) return null;

    const transactions = await getTransactions(session.user.id);

    // Explicitly type 't' as Transaction for reduce
    const totalIncome = transactions
        .filter((t) => t.type === 'INCOME')
        .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
        .filter((t) => t.type === 'EXPENSE')
        .reduce((sum, t) => sum + t.amount, 0);

    const balance = totalIncome - totalExpense;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Finance</h2>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <div className="card p-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
                            <DollarSign className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Net Balance</p>
                            <h3 className="text-2xl font-bold">${balance.toFixed(2)}</h3>
                        </div>
                    </div>
                </div>
                <div className="card p-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 text-green-600 rounded-full">
                            <TrendingUp className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Total Income</p>
                            <h3 className="text-2xl font-bold text-green-600">+${totalIncome.toFixed(2)}</h3>
                        </div>
                    </div>
                </div>
                <div className="card p-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-red-100 text-red-600 rounded-full">
                            <TrendingDown className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Total Expenses</p>
                            <h3 className="text-2xl font-bold text-red-600">-${totalExpense.toFixed(2)}</h3>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <AddTransactionForm />

                <div className="card p-6">
                    <h3 className="text-lg font-semibold mb-4">Recent Transactions</h3>
                    <div className="space-y-4">
                        {transactions.length === 0 ? (
                            <p className="text-muted-foreground text-center py-8">No transactions found.</p>
                        ) : (
                            transactions.map((t) => (
                                <div key={t.id} className="flex items-center justify-between p-3 border rounded-lg bg-gray-50/50">
                                    <div className="flex items-center gap-3">
                                        <div className={cn("p-2 rounded-full", t.type === 'INCOME' ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600")}>
                                            {t.type === 'INCOME' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                                        </div>
                                        <div>
                                            <p className="font-medium">{t.description}</p>
                                            <p className="text-xs text-muted-foreground">{t.category} • {new Date(t.date).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={cn("font-bold", t.type === 'INCOME' ? "text-green-600" : "text-red-600")}>
                                            {t.type === 'INCOME' ? '+' : '-'}${t.amount.toFixed(2)}
                                        </span>
                                        <form action={async () => {
                                            'use server';
                                            await deleteTransaction(t.id);
                                        }}>
                                            <button className="text-muted-foreground hover:text-red-500 transition-colors">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </form>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
