import { Head, useForm } from '@inertiajs/react';

export default function AdminLogin() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: true,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/admin/login');
    };

    return (
        <>
            <Head title="Admin Login - Raily Store" />
            <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
                <div className="sticker-card w-full max-w-md rounded-[24px] p-6 sm:p-8">
                    <div className="flex items-center gap-3">
                        <img
                            src="/images/raily-logo.jpg"
                            alt="Logo Raily Store"
                            width="48"
                            height="48"
                            className="h-12 w-12 rounded-full border-2 border-ink object-cover shadow-[2px_2px_0_#4A1D2B]"
                        />
                        <div>
                            <h1 className="font-display text-2xl font-bold text-ink">
                                Admin Raily Store
                            </h1>
                            <p className="text-xs font-medium text-ink-muted">
                                Panel internal khusus pengelola toko
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        {errors.email && (
                            <div
                                role="alert"
                                className="rounded-[12px] border-2 border-[#9E1C36] bg-[#FDE8EC] px-3.5 py-2.5 text-xs font-bold text-[#9E1C36]"
                            >
                                {errors.email}
                            </div>
                        )}

                        <div>
                            <label
                                htmlFor="admin-email"
                                className="block text-xs font-bold uppercase tracking-wide text-ink"
                            >
                                Email Admin
                            </label>
                            <input
                                id="admin-email"
                                type="email"
                                required
                                autoComplete="username"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="Masukkan email admin"
                                className="mt-1.5 min-h-[46px] w-full rounded-[12px] border-2 border-ink bg-canvas px-3.5 text-sm font-medium text-ink"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="admin-password"
                                className="block text-xs font-bold uppercase tracking-wide text-ink"
                            >
                                Password
                            </label>
                            <input
                                id="admin-password"
                                type="password"
                                required
                                autoComplete="current-password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="Masukkan password admin"
                                className="mt-1.5 min-h-[46px] w-full rounded-[12px] border-2 border-ink bg-canvas px-3.5 text-sm font-medium text-ink"
                            />
                        </div>

                        <label
                            htmlFor="admin-remember"
                            className="flex min-h-[40px] items-center gap-2 text-sm font-semibold text-ink-muted"
                        >
                            <input
                                id="admin-remember"
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="h-4 w-4 accent-cta"
                            />
                            <span>Ingat sesi login ini</span>
                        </label>

                        <button
                            type="submit"
                            disabled={processing}
                            className="sticker-btn inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-cta px-5 text-sm font-bold text-white hover:bg-cta-hover disabled:opacity-60"
                        >
                            {processing ? 'Memverifikasi...' : 'Masuk ke Dashboard'}
                        </button>
                    </form>
                </div>
            </main>
        </>
    );
}
