import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { StiltHouseMark } from '@/components/ui/Motif';

export function AdminLogin() {
  usePageMeta('Đăng nhập quản trị | Hương Sắc Xứ Mường');
  const { user, loading, signIn } = useAuth();
  const { settings } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to="/admin" replace />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signIn(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-gradient-to-b from-cream via-cream to-honey-100/40 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-5 text-center sm:mb-6">
          <StiltHouseMark className="mx-auto h-16 w-24 text-wood-500" />
          <h1 className="mt-2 text-balance font-display text-2xl text-forest-900 sm:text-[1.75rem]">Trang quản trị ban tổ chức</h1>
          <p className="mt-1 text-sm text-ink/65">{settings.pickupAddress}</p>
        </div>

        <form onSubmit={handleSubmit} className="menu-panel rounded-xl2 border border-wood-300/40 bg-rice p-5 shadow-float sm:p-6">
          <label htmlFor="admin-email" className="block text-sm font-semibold text-forest-900">
            Email quản trị
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-base mt-1.5"
            placeholder="ban-to-chuc@truong.edu.vn"
          />

          <label htmlFor="admin-password" className="mt-4 block text-sm font-semibold text-forest-900">
            Mật khẩu
          </label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-base mt-1.5"
            placeholder="••••••••"
          />

          {error && (
            <p role="alert" className="mt-3 rounded-xl border border-thocam-500/30 bg-thocam-500/10 px-3 py-2.5 text-xs font-medium leading-relaxed text-thocam-700">
              {error}
            </p>
          )}

          <Button type="submit" variant="primary" size="lg" fullWidth className="mt-5" loading={submitting}>
            Đăng nhập
          </Button>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <Badge tone="forest">Ban tổ chức Hội chợ</Badge>
            <button type="button" onClick={() => navigate('/')} className="inline-flex min-h-[44px] items-center rounded-lg px-2 font-semibold text-forest-700 transition-colors duration-200 hover:bg-forest-50 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600/40 focus-visible:ring-offset-2 focus-visible:ring-offset-rice">
              Về trang khách
            </button>
          </div>
        </form>

        <p className="mt-4 text-balance text-center text-[11px] leading-relaxed text-ink/55">
          Khu vực quản trị dành riêng cho Ban tổ chức Hội chợ Dinh dưỡng – Trường PT DTNT THPT Hòa Bình. Vui lòng đăng
          xuất sau khi sử dụng trên thiết bị dùng chung.
        </p>
      </div>
    </div>
  );
}
