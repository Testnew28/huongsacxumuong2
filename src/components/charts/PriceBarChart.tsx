import { useMemo, useState } from 'react';
import type { Product } from '@/types';
import { marketAverage } from '@/lib/finance';
import { formatNumber, formatPercent, formatVND } from '@/lib/format';

interface PriceBarChartProps {
  products: Product[];
  limit?: number;
}

const FALLBACK_REASONS = [
  'Thu mua trực tiếp từ nhà vườn, giảm khâu trung gian.',
  'Gộp chuyến vận chuyển và đóng gói để tiết kiệm chi phí.',
  'Không phát sinh chi phí thuê mặt bằng chợ.',
];

function reasonsFor(product: Product): string[] {
  const reasons = product.lyDoReHon;
  return reasons && reasons.length > 0 ? reasons : FALLBACK_REASONS;
}

// Ước lượng số dòng của từng lý do để cấp đủ chiều cao cho foreignObject.
function estimateReasonLines(reason: string): number {
  const charsPerLine = 72;
  return Math.max(1, Math.ceil(reason.length / charsPerLine));
}

function detailHeightFor(reasons: string[]): number {
  const lineCount = reasons.reduce((total, reason) => total + estimateReasonLines(reason), 0);
  return 76 + lineCount * 16 + Math.max(0, reasons.length - 1) * 2;
}

/**
 * Biểu đồ cột so sánh giá chợ trung bình (xám) và giá hội chợ (xanh).
 * Vẽ bằng SVG thuần – nhẹ, không thư viện, chạy tốt trên điện thoại.
 * Có bảng dữ liệu thay thế cho trình đọc màn hình.
 */
export function PriceBarChart({ products, limit = 40 }: PriceBarChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const data = useMemo(
    () => products.slice(0, limit).map((p) => ({ p, market: marketAverage(p) })),
    [products, limit],
  );

  if (data.length === 0) return null;

  const max = Math.max(...data.map((d) => Math.max(d.market, d.p.price)), 1);
  const rowH = 26;
  const expandedIndex = data.findIndex((d) => d.p.id === expandedId);
  const expandedData = expandedIndex >= 0 ? data[expandedIndex] : null;
  const detailH = expandedData ? detailHeightFor(reasonsFor(expandedData.p)) : 0;
  const rowPositions = data.map((d, i) => ({
    d,
    i,
    y: 12 + i * rowH + (expandedIndex >= 0 && i > expandedIndex ? detailH : 0),
  }));
  const height = data.length * rowH + (expandedIndex >= 0 ? detailH : 0) + 44;
  const labelW = 148;
  const chartW = 520;
  const viewW = labelW + chartW + 60;

  function toggleRow(id: string) {
    setExpandedId((current) => (current === id ? null : id));
  }

  return (
    <figure className="card-surface min-w-0 p-4">
      <figcaption className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-forest-900">Giá chợ trung bình so với giá hội chợ</h3>
          <p className="text-[11px] leading-relaxed text-ink/70">
            Đơn vị: nghìn đồng · Giá chợ trung bình = (giá min + giá max) / 2
          </p>
          <p className="mt-1 text-[11px] text-ink/65">Nhấp vào từng sản phẩm để xem lý do giá rẻ hơn</p>
          <p className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-ink/65 print:hidden sm:hidden">
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
              className="shrink-0"
            >
              <path d="M4 12h16M7 9l-3 3 3 3M17 9l3 3-3 3" />
            </svg>
            Vuốt ngang để xem đủ biểu đồ
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3 text-[11px] font-medium text-ink/70">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-4 rounded-sm bg-ink/30" /> Giá chợ
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-4 rounded-sm bg-forest-500" /> Hội chợ
          </span>
        </div>
      </figcaption>

      <div className="scroll-thin overflow-x-auto overscroll-x-contain pb-1">
        <svg
          viewBox={`0 0 ${viewW} ${height}`}
          className="h-auto w-full min-w-[520px]"
          role="img"
          aria-label="Biểu đồ so sánh giá chợ và giá hội chợ của các sản phẩm"
        >
          {/* Trục dọc */}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <line
              key={t}
              x1={labelW + t * chartW}
              x2={labelW + t * chartW}
              y1={8}
              y2={height - 28}
              stroke="#6B4A2F"
              strokeWidth="0.7"
              opacity="0.15"
            />
          ))}

          {rowPositions.map(({ d, i, y }) => {
            const marketW = (d.market / max) * chartW;
            const priceW = (d.p.price / max) * chartW;
            const active = hover === i;
            const isOpen = expandedId === d.p.id;
            const reasons = reasonsFor(d.p);

            return (
              <g
                key={d.p.id}
                onClick={() => toggleRow(d.p.id)}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                tabIndex={0}
                role="button"
                aria-label={`${d.p.name}: giá chợ ${formatNumber(d.market)} đồng, giá hội chợ ${formatNumber(d.p.price)} đồng`}
                className="cursor-pointer outline-none"
                aria-expanded={isOpen}
              >
                <rect
                  x={0}
                  y={y - 3}
                  width={viewW}
                  height={rowH}
                  className={`transition-colors duration-200 ease-out ${active ? 'fill-cream' : 'fill-transparent'}`}
                />
                <text
                  x={4}
                  y={y + 12}
                  fontSize="9.5"
                  fill="#1F2A1C"
                  opacity={active ? 1 : 0.72}
                  className="transition-opacity duration-200"
                >
                  {d.p.name.length > 26 ? `${d.p.name.slice(0, 25)}…` : d.p.name}
                </text>
                <rect x={labelW} y={y + 2} width={Math.max(1, marketW)} height={7} rx={3.5} fill="#1F2A1C" opacity="0.28" />
                <rect x={labelW} y={y + 11} width={Math.max(1, priceW)} height={7} rx={3.5} fill="#2F7550" />
                <text
                  x={labelW + chartW + 30}
                  y={y + 12}
                  fontSize="9"
                  fill="#2F7550"
                  fontWeight="700"
                  textAnchor="end"
                >
                  {Math.round(d.p.price / 1000)}k
                </text>
                <text
                  x={labelW + chartW + 58}
                  y={y + 12}
                  fontSize="9"
                  fill="#1F2A1C"
                  opacity="0.65"
                  textAnchor="end"
                >
                  {Math.round(d.market / 1000)}k
                </text>
                {isOpen && (
                  <g className="accordion-panel print:animate-none">
                    <rect
                      x={0.5}
                      y={y + rowH - 2}
                      width={viewW - 1}
                      height={detailH - 6}
                      rx={10}
                      fill="#F5F0E4"
                      stroke="#C9A77C"
                      strokeOpacity="0.5"
                      strokeWidth="1"
                    />
                    <foreignObject x={12} y={y + rowH + 2} width={viewW - 24} height={detailH - 12}>
                      <div className="text-ink">
                        <p className={`text-[12px] font-bold leading-snug ${d.market >= d.p.price ? 'text-forest-700' : 'text-honey-800'}`}>
                          {d.market >= d.p.price
                            ? `Tiết kiệm ${formatVND(d.market - d.p.price)} (rẻ hơn ${formatPercent(d.market > 0 ? (d.market - d.p.price) / d.market : 0, 1)} so với giá chợ)`
                            : `Cao hơn giá chợ ${formatVND(d.p.price - d.market)} (${formatPercent(d.market > 0 ? (d.p.price - d.market) / d.market : 0, 1)})`}
                        </p>
                        <p className="mt-1 text-[11px] font-semibold leading-snug text-ink/70">Vì sao giá hội chợ rẻ hơn?</p>
                        <ul className="mt-1 list-disc space-y-1 pl-5 text-[11px] leading-snug text-ink/85">
                          {reasons.map((reason) => (
                            <li key={reason}>{reason}</li>
                          ))}
                        </ul>
                      </div>
                    </foreignObject>
                  </g>
                )}
              </g>
            );
          })}

          <line x1={labelW} x2={labelW + chartW} y1={height - 20} y2={height - 20} stroke="#6B4A2F" opacity="0.25" />
          <text x={labelW} y={height - 8} fontSize="8.5" fill="#1F2A1C" opacity="0.65">
            0
          </text>
          <text x={labelW + chartW - 24} y={height - 8} fontSize="8.5" fill="#1F2A1C" opacity="0.65">
            {Math.round(max / 1000)}k
          </text>
        </svg>
      </div>
    </figure>
  );
}