import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Product } from '@/types';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LeafCheck } from '@/components/ui/Motif';
import { ProductImage } from './ProductImage';
import { EthnicBadge } from './EthnicBadge';
import { availableStock, isOrderable, productCategoryLabel } from '@/lib/repo';
import { formatPercent, formatVND } from '@/lib/format';
import { marketAverage, savingRatio } from '@/lib/finance';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';

export function ProductDrawer({
  product,
  open,
  onClose,
}: {
  product: Product | null;
  open: boolean;
  onClose: () => void;
}) {
  const { addToCart } = useCart();
  const { push } = useToast();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const photoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQty(1);
  }, [product?.id]);

  if (!product) return null;

  const available = availableStock(product);
  const orderable = isOrderable(product);
  const marketAvg = marketAverage(product);
  const saving = savingRatio(product);
  const max = Math.max(product.marketMax || 0, product.price, 1);

  function handleAdd(goCheckout = false) {
    if (!product) return;
    addToCart(product, qty, photoRef.current);
    if (goCheckout) {
      navigate('/dat-hang');
    } else {
      push(`Đã thêm ${qty} ${product.unit} vào giỏ.`, 'success');
    }
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Chi tiết sản phẩm"
      widthClass="sm:max-w-xl"
      footer={
        <div className="space-y-2.5 sm:space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center overflow-hidden rounded-xl2 border border-wood-300/60 bg-rice shadow-sm">
              <button
                type="button"
                aria-label="Giảm số lượng"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-l-xl2 text-lg text-ink/70 transition-colors hover:bg-forest-50 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest-600/40"
              >
                −
              </button>
              <span className="min-w-10 px-1 text-center text-base font-bold tabular-nums" aria-live="polite">
                {qty}
              </span>
              <button
                type="button"
                aria-label="Tăng số lượng"
                onClick={() => setQty((q) => Math.min(available, q + 1))}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-r-xl2 text-lg text-ink/70 transition-colors hover:bg-forest-50 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest-600/40"
              >
                +
              </button>
            </div>
            <div className="min-w-0 text-right">
              <p className="text-xs text-ink/60">Tạm tính</p>
              <p className="price-tag break-words text-lg font-extrabold text-cam-600">{formatVND(product.price * qty)}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="forest" onClick={() => handleAdd(false)} disabled={!orderable}>
              {product.status === 'pending_supply' ? 'Đặt trước' : 'Thêm vào giỏ'}
            </Button>
            <Button variant="forest" onClick={() => handleAdd(true)} disabled={!orderable}>
              Mua ngay
            </Button>
          </div>
          <p className="text-center text-[11px] leading-relaxed text-ink/60">Nhận hàng tại trường · Thanh toán COD hoặc VietQR</p>
        </div>
      }
    >
      <div ref={photoRef}>
        <ProductImage
          src={product.imageUrl}
          alt={product.imageAlt || `Ảnh sản phẩm ${product.name}`}
          categoryId={product.categoryId}
          seed={product.id + product.name}
          showIllustration={!product.benchmarkNote || Boolean(product.imageUrl)}
          className="aspect-[4/3] w-full"
          priority
        />
      </div>

      <div className="space-y-4 p-4 sm:space-y-5 sm:p-5">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
            <Badge tone="honey">{productCategoryLabel(product)}</Badge>
            <EthnicBadge ethnicities={product.ethnicities} limit={3} />
          </div>
          <h2 className="break-words text-xl leading-snug sm:text-2xl">{product.name}</h2>
          <p className="mt-1 break-words text-sm leading-relaxed text-ink/60">
            {product.commune ? `${product.commune}, ` : ''}
            {product.district} · Quy cách: <strong className="text-ink/80">{product.unit}</strong>
          </p>
        </div>

        {product.status === 'pending_supply' && (
          <div className="rounded-xl2 border border-teal-200 bg-teal-50 px-3.5 py-3 text-sm leading-relaxed text-teal-900">
            <strong>Đặt trước theo yêu cầu:</strong> sản phẩm đang chờ ban tổ chức xác nhận nguồn cung từ HTX.
            Bạn vẫn có thể đặt trước, ban tổ chức sẽ liên hệ nếu cần điều chỉnh.
          </div>
        )}

        {product.description && <p className="text-sm leading-relaxed text-ink/75">{product.description}</p>}

        {/* So sánh giá */}
        <section className="rounded-xl2 border border-wood-300/40 bg-cream/70 p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink/60">{product.benchmarkNote ? 'Giá tham khảo tạm tính' : 'Giá tại hội chợ'}</p>
              <p className="price-tag break-words text-xl font-extrabold text-cam-600 sm:text-2xl">{formatVND(product.price)}</p>
            </div>
            {!product.benchmarkNote && saving > 0.001 ? (
              <Badge tone="forest" className="shrink-0 text-xs">
                Rẻ hơn chợ {formatPercent(saving, 1)}
              </Badge>
            ) : (
              <Badge tone="honey" className="shrink-0 text-xs">
                Giá tham khảo
              </Badge>
            )}
          </div>

          {product.benchmarkNote ? (
            <p className="mt-3 break-words text-xs leading-relaxed text-ink/60">
              Khoảng giá khảo sát tại {product.marketLocation}: {formatVND(product.marketMin)} – {formatVND(product.marketMax)} / {product.unit}
            </p>
          ) : (
            <div className="mt-3 min-w-0 space-y-2 text-xs">
            <div>
              <div className="mb-1 flex min-w-0 items-baseline justify-between gap-2 text-ink/60">
                <span className="min-w-0 break-words">{product.benchmarkNote ? `Khoảng khảo sát tại ${product.marketLocation || 'chợ địa phương'}` : 'Giá chợ trung bình'}</span>
                <span className="shrink-0 font-semibold">{formatVND(marketAvg)}</span>
              </div>
              <div className="h-2.5 w-full max-w-full overflow-hidden rounded-full bg-wood-100">
                <div
                  className="bar-grow h-full rounded-full bg-ink/35"
                  style={{ width: `${Math.min(100, (marketAvg / max) * 100)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="mb-1 flex min-w-0 items-baseline justify-between gap-2 text-ink/60">
                <span className="min-w-0 break-words">{product.benchmarkNote ? 'Trung điểm tham khảo tạm tính' : 'Giá hội chợ'}</span>
                <span className="shrink-0 font-semibold text-forest-700">{formatVND(product.price)}</span>
              </div>
              <div className="h-2.5 w-full max-w-full overflow-hidden rounded-full bg-wood-100">
                <div
                  className="bar-grow h-full rounded-full bg-forest-500"
                  style={{ width: `${Math.min(100, (product.price / max) * 100)}%` }}
                />
              </div>
            </div>
            <p className="pt-1 text-[11px] leading-relaxed text-ink/60">
              {product.benchmarkNote ? 'Khoảng giá khảo sát' : 'Khảo sát chợ Tân Hòa & TP. Hòa Bình'}: {formatVND(product.marketMin)} – {formatVND(product.marketMax)}
            </p>
          </div>
          )}
          {product.benchmarkNote && <div className="mt-3 space-y-2 border-t border-wood-300/40 pt-3"><p className="break-words text-xs leading-relaxed text-honey-800">{product.benchmarkNote}</p>{product.priceSources?.map((source) => <p key={source.url} className="break-words text-xs leading-relaxed text-ink/70"><a className="font-semibold text-forest-700 underline" href={source.url} target="_blank" rel="noreferrer">{source.seller}</a> · {formatVND(source.packPrice)} / {source.packSize}{source.listPrice ? ` (giá niêm yết ${formatVND(source.listPrice)})` : ''} · ${source.observedAt}{source.stockNote ? ` · ${source.stockNote}` : ''}</p>)}</div>}
        </section>

        {/* Khoa học */}
        <section className="rounded-xl2 border border-forest-200/70 bg-forest-50/60 p-4 shadow-sm sm:p-5">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-forest-900">
            <LeafCheck className="h-4 w-4 text-forest-600" /> Khoa học & An toàn thực phẩm (S)
          </h3>
          <p className="text-sm leading-relaxed text-ink/75">{product.nutrition}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink/70">{product.safety}</p>
          {product.certs.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {product.certs.map((c) => (
                <li key={c} className="inline-flex items-center gap-1 rounded-md border border-shoot-200 bg-white px-2 py-1 text-[11px] font-semibold text-forest-800">
                  <LeafCheck /> {c}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl2 border border-wood-300/40 bg-rice p-4 shadow-sm sm:p-5">
          <h3 className="mb-1.5 text-sm font-bold text-wood-700">Bảo quản & sử dụng</h3>
          <p className="text-sm leading-relaxed text-ink/70">{product.storage}</p>
        </section>

        <div className="flex items-center justify-between gap-2 rounded-xl2 bg-cream px-3.5 py-2.5 text-sm">
          <span className="shrink-0 text-ink/60">Tồn khả dụng</span>
          <span className={`min-w-0 break-words text-right font-bold ${available === 0 ? 'text-thocam-600' : 'text-forest-700'}`}>
            {available} {product.unit}
          </span>
        </div>
      </div>
    </Drawer>
  );
}
