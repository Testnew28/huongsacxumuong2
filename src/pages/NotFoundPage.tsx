import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6 sm:py-24">
      <p className="font-display text-6xl font-bold text-wood-300 sm:text-7xl">404</p>
      <h1 className="mt-2 text-2xl sm:text-3xl">Không tìm thấy trang</h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ink/70">
        Đường dẫn có thể đã thay đổi. Bạn có thể về trang chủ hoặc vào gian hàng để chọn nông sản.
      </p>
      <div className="mt-6 flex w-full max-w-sm flex-col justify-center gap-2.5 sm:max-w-none sm:flex-row">
        <Link to="/" className="block w-full sm:w-auto">
          <Button variant="primary" fullWidth className="sm:w-auto">Về trang chủ</Button>
        </Link>
        <Link to="/cua-hang" className="block w-full sm:w-auto">
          <Button variant="outline" fullWidth className="sm:w-auto">Vào gian hàng</Button>
        </Link>
      </div>
    </div>
  );
}
