import { useRef, useState } from 'react';
import type { Product } from '@/types';
import { ProductImage } from './ProductImage';
import { EthnicBadge } from './EthnicBadge';
import { ScienceBadges } from './ScienceBadges';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { availableStock, isOrderable } from '@/lib/repo';
import { formatPercent, formatVND, shortAddress } from '@/lib/format';
import { marketAverage, savingRatio } from '@/lib/finance';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
  product: Product;
  onOpen: (p: Product) => void;
  highlight?: boolean;
}

export function ProductCard({ product, onOpen, highlight }: ProductCardProps) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const photoRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | null>(null);

  const available = availableStock(product);
  const orderable = isOrderable(product);
  const marketAvg = marketAverage(product);
  const saving = savingRatio(product);
  const isPreOrder = product.status === 'pending_supply';

  function handleAdd() {
    if (!orderable) return;
    addToCart(product, 1, photoRef.current);
    setAdded(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1000);
  }

  return (
    <article
      id={`product-${product.id}`}
      className={`product-card card-surface group relative flex flex-col overflow-hidden motion-safe:focus-within:-translate-y-1 focus-within:border-honey-500 focus-within:shadow-float ${
        highlight ? 'new-product-pulse border-teal-400' : ''
      }`}
    >
      <div ref={photoRef} className="relative">
        <button
          type="button"
          onClick={() => onOpen(product)}
          className="block w-full overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest-600/50"
          aria-label={`Xem chi tiết ${product.name}`}
        >
          <ProductImage
            src={product.imageUrl}
            alt={product.imageAlt || `Ảnh sản phẩm ${product.name}`}
            categoryId={product.categoryId}
            seed={product.id + product.name}
            showIllustration={!product.benchmarkNote || Boolean(product.imageUrl)}
            className="aspect-[4/3] w-full"
            imgClassName="product-photo"
          />
        </button>

        {/* Tem dân tộc góc trái */}
        <div className="pointer-events-none absolute left-2 top-2 max-w-[75%]">
          <EthnicBadge ethnicities={product.ethnicities} className="shadow-sm" />
        </div>

        {/* Trạng thái */}
        {isPreOrder && (
          <div className="pointer-events-none absolute right-2 top-2">
            <Badge tone="teal" className="shadow-sm">
              Đặt trước
            </Badge>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2 p-3 sm:p-4">
        <div>
          <h3 className="line-clamp-2 min-h-[2.6rem] break-words text-[15px] font-bold leading-snug text-forest-900">
            <button
              type="button"
              onClick={() => onOpen(product)}
              className="rounded-sm text-left transition-colors hover:text-cam-600 focus-visible:text-cam-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest-600/50"
            >
              {product.name}
            </button>
          </h3>
          <p className="mt-0.5 line-clamp-1 break-words text-[11px] text-ink/60">
            {product.marketLocation || shortAddress(product.district, product.commune)} · {product.unit}
          </p>
        </div>

        <ScienceBadges certs={product.certs} max={2} />

        <div className="mt-auto">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
            {product.benchmarkNote && <span className="text-[10px] font-semibold text-amber-800">Giá tham khảo tạm tính</span>}
            <span className="price-tag break-words text-base font-extrabold text-cam-600 sm:text-lg">{formatVND(product.price)}</span>
            {!product.benchmarkNote && marketAvg > 0 && (
              <span className="text-[11px] text-ink/60 line-through">{formatVND(marketAvg)}</span>
            )}
          </div>
          {product.benchmarkNote && <p className="break-words text-[11px] leading-snug text-ink/60">Khảo sát: {formatVND(product.marketMin)}–{formatVND(product.marketMax)} / {product.unit}</p>}
          <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-[11px]">
            {!product.benchmarkNote && saving > 0.001 && (
              <span className="font-semibold text-forest-700">Tiết kiệm {formatPercent(saving, 1)}</span>
            )}
            <span className="min-w-0 break-words text-ink/60">
              · {product.benchmarkNote ? `Nguồn hàng chưa xác nhận` : isPreOrder ? `Đặt trước tối đa ${available}` : `Còn ${available} ${product.unit}`}
            </span>
          </div>
        </div>

        <div className="relative z-10 mt-1">
          <Button
            variant="forest"
            size="md"
            fullWidth
            onClick={handleAdd}
            disabled={!orderable}
            aria-label={`Thêm ${product.name} vào giỏ`}
            className="min-h-[44px] gap-1.5 !px-2 !text-[13px] leading-tight sm:gap-2 sm:!px-4 sm:!text-sm"
          >
            {added ? (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true" className="shrink-0">
                  <path d="m5 13 4 4L19 7" />
                </svg>
                Đã thêm
              </>
            ) : isPreOrder ? (
              'Đặt trước'
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="hidden shrink-0 min-[360px]:block">
                  <path d="M6 7h12l-1.5 12h-9L6 7Z" />
                  <path d="M9 7a3 3 0 0 1 6 0" />
                </svg>
                Thêm vào giỏ
              </>
            )}
          </Button>
        </div>
      </div>
    </article>
  );
}
