import { useMemo } from 'react';
import { useStore } from '@/context/StoreContext';
import { computeFinance } from '@/lib/finance';
import { useCountUp } from '@/hooks/useCountUp';
import { useInView } from '@/hooks/useInView';
import { formatNumber, formatPercent } from '@/lib/format';
import { MotifDivider } from '@/components/ui/Motif';

export function Counters() {
  const { products, settings } = useStore();
  const { ref, inView } = useInView<HTMLDivElement>(0.25);
  const summary = useMemo(
    () => computeFinance(products, settings.shippingCost),
    [products, settings.shippingCost],
  );

  const productCount = useCountUp(summary.productCount, 1200, inView);
  const qty = useCountUp(summary.plannedQty, 1200, inView);
  const revenue = useCountUp(summary.revenue, 1200, inView);
  const saving = useCountUp(summary.avgSaving * 100, 1200, inView);

  return (
    <section className="relative overflow-hidden bg-forest-900 py-12 text-cream sm:py-16" ref={ref}>
      <div className="pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden="true">
        <svg width="100%" height="100%">
          <defs>
            <pattern id="counter-motif" width="64" height="64" patternUnits="userSpaceOnUse">
              <path d="M32 8 48 32 32 56 16 32Z" stroke="#FBF6EA" strokeWidth="1.2" fill="none" />
              <circle cx="32" cy="32" r="6" stroke="#FBF6EA" strokeWidth="1.2" fill="none" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#counter-motif)" />
        </svg>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-honey-200">
          Số liệu tự tính từ bảng khảo sát giá
        </p>
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-6 lg:grid-cols-4">
          <Stat value={formatNumber(productCount)} unit="mặt hàng" label="Nội địa Hòa Bình" />
          <Stat value={formatNumber(qty)} unit="sản phẩm" label="Số lượng dự kiến" />
          <Stat value={formatNumber(revenue)} unit="đ" label="Doanh thu dự toán" big />
          <Stat value={formatPercent(saving / 100, 1)} unit="" label="Tiết kiệm trung bình so với chợ" />
        </div>
        <MotifDivider className="my-7 text-cream/30" />
        <p className="text-center text-xs leading-relaxed text-cream/72">
          Doanh thu = giá bán × số lượng; vốn = giá nhập × số lượng; lợi nhuận gộp = doanh thu − vốn; lợi nhuận
          ròng = lợi nhuận gộp − chi phí vận chuyển & đóng gói ({formatNumber(settings.shippingCost)} đ).
        </p>
      </div>
    </section>
  );
}

function Stat({
  value,
  unit,
  label,
  big,
}: {
  value: string;
  unit: string;
  label: string;
  big?: boolean;
}) {
  return (
    <div className="min-w-0 text-center">
      <p className={`price-tag break-words font-display font-bold leading-tight text-honey-200 [overflow-wrap:anywhere] ${big ? 'text-xl sm:text-2xl lg:text-3xl' : 'text-2xl sm:text-3xl'}`}>
        {value}
        {unit && <span className="ml-1 whitespace-nowrap text-xs font-sans font-semibold text-cream/82 sm:text-sm">{unit}</span>}
      </p>
      <p className="mt-1 text-[11px] font-medium leading-relaxed text-cream/75 sm:text-xs">{label}</p>
    </div>
  );
}
