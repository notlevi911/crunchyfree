'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';

export default function RegisterPage() {
    const { register } = useAuth();
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const onSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSubmitting(true);
        try {
            await register({ email, username, password });
            router.push('/');
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-sm mx-auto mt-12 sm:mt-20">
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-xl">
                <div className="flex items-center gap-2 justify-center mb-6">
                    <span className="flex items-center justify-center w-9 h-9 rounded-lg bg-brand-500 text-black">
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 translate-x-[1px]"><path d="M6 4l14 8-14 8V4z" /></svg>
                    </span>
                </div>
                <h1 className="text-xl font-semibold text-center mb-1">Create an account</h1>
                <p className="text-sm text-zinc-500 text-center mb-6">Track watch progress and pick up where you left off.</p>
                <form onSubmit={onSubmit} className="space-y-3">
                    <input
                        type="text" required placeholder="Username" value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm focus:outline-none focus:border-brand-500/70 focus:ring-1 focus:ring-brand-500/30 transition-colors"
                    />
                    <input
                        type="email" required placeholder="Email" value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm focus:outline-none focus:border-brand-500/70 focus:ring-1 focus:ring-brand-500/30 transition-colors"
                    />
                    <input
                        type="password" required minLength={6} placeholder="Password (min 6 chars)" value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm focus:outline-none focus:border-brand-500/70 focus:ring-1 focus:ring-brand-500/30 transition-colors"
                    />
                    {error && <p className="text-rose-400 text-sm">{error}</p>}
                    <button
                        type="submit" disabled={submitting}
                        className="w-full py-2.5 rounded-xl bg-brand-500 hover:bg-brand-400 disabled:opacity-50 text-black font-semibold transition-colors"
                    >
                        {submitting ? 'Creating account...' : 'Register'}
                    </button>
                </form>
            </div>
            <p className="text-sm text-zinc-500 mt-5 text-center">
                Already have an account? <Link href="/login" className="text-brand-400 font-medium">Log in</Link>
            </p>
        </div>
    );
}
