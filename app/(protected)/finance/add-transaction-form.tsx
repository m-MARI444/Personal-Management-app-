'use client';

import { useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { addTransaction } from './actions';

export function AddTransactionForm() {
    const formRef = useRef<HTMLFormElement>(null);
    const [isPending, setIsPending] = useState(false);

    async function clientAction(formData: FormData) {
        setIsPending(true);
        const result = await addTransaction(formData);
        setIsPending(false);

        if (result?.success) {
            formRef.current?.reset();
        } else if (result?.error) {
            alert(result.error);
        }
    }

    return (
        <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4">Add Transaction</h3>
            <form ref={formRef} action={clientAction} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Amount</label>
                        <input type="number" step="0.01" name="amount" required className="input w-full" placeholder="0.00" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Type</label>
                        <select name="type" className="input w-full">
                            <option value="INCOME">Income</option>
                            <option value="EXPENSE">Expense</option>
                        </select>
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium">Category</label>
                    <input type="text" name="category" required className="input w-full" placeholder="e.g. Salary, Rent" />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium">Description</label>
                    <input type="text" name="description" required className="input w-full" placeholder="Transaction details" />
                </div>
                <button type="submit" disabled={isPending} className="btn btn-primary w-full gap-2">
                    <Plus className="w-4 h-4" /> {isPending ? 'Adding...' : 'Add Transaction'}
                </button>
            </form>
        </div>
    );
}
