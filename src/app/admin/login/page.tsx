'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Lock } from 'lucide-react';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { LanguageToggle } from '@/components/layout/language-toggle';
import { useLanguage } from '@/context/language-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function AdminLoginPage() {
  const { language, t } = useLanguage();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          language === 'en' && typeof data.error === 'string' && /[\u0980-\u09FF]/.test(data.error)
            ? 'Sign-in failed. Please check your credentials and try again.'
            : data.error || t('লগইন ব্যর্থ হয়েছে।', 'Sign-in failed.')
        );
        setLoading(false);
        return;
      }
      router.push('/admin');
      router.refresh();
    } catch {
      setError(t('নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।', 'A network error occurred. Please try again.'));
      setLoading(false);
    }
  };

  return (
    <main id="main-content" tabIndex={-1} className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <LanguageToggle />
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8 space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="relative h-14 w-14 overflow-hidden rounded-full border border-[#65A30D]/30 bg-[#FAF8EF]">
            <Image
              src="/images/nutriharvest-logo.jpg"
              alt="NutriHarvest Logo"
              fill
              sizes="56px"
              className="object-contain"
            />
          </div>
          <h1 className="text-2xl font-bold text-[#14532D] dark:text-[#4ADE80]">
            NutriHarvest Admin
          </h1>
          <p className="text-sm text-muted-foreground">
            {t('অ্যাডমিন ড্যাশবোর্ডে প্রবেশ করতে লগইন করুন', 'Sign in to access the admin dashboard')}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="admin-email">{t('ইমেইল', 'Email')}</Label>
            <Input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@nutriharvest.com"
              className="h-11 bg-background"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="admin-password">{t('পাসওয়ার্ড', 'Password')}</Label>
            <Input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-11 bg-background"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="h-11 w-full rounded-xl bg-[#14532D] text-base font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Lock className="mr-2 h-4 w-4" />
            <span>{loading ? t('যাচাই হচ্ছে...', 'Signing in...') : t('লগইন করুন', 'Sign in')}</span>
          </Button>
        </form>

        <div className="text-center">
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground hover:underline">
            ← {t('ওয়েবসাইটে ফিরে যান', 'Back to website')}
          </Link>
        </div>
      </div>
    </main>
  );
}
