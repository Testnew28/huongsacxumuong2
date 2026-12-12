import { useMemo, useState } from 'react';
import type { Order, OrderStatus } from '@/types';
import { ORDER_STATUS_LABEL, ORDER_STATUS_TONE, PAYMENT_LABEL } from '@/types';
import { cn, formatDateTime, formatVND, normalizePhone } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { setOrderStatus } from '@/lib/repo';
import { useToast } from '@/context/ToastContext';

const STATUSES: OrderStatus[] = ['new', 'confirmed', 'paid', 'delivered', 'cancelled'];

export function AdminOrders({
  orders,
  onChanged,
  loading,
}: {
  orders: Order[];
  onChanged: () => void;
  loading: boolean;
}) {
  const { push } = useToast();
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: orders.length };
    STATUSES.forEach((s) => (map[s] = orders.filter((o) => o.status === s).length));
    return map;
  }, [orders]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== 'all' && o.status !== filter) return false;
      if (!q) return true;
      return (
        o.code.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        normalizePhone(o.phone).includes(normalizePhone(q)) ||
        o.classUnit.toLowerCase().includes(q)
      );
    });
  }, [orders, filter, query]);

  async function changeStatus(order: Order, status: OrderStatus) {
    if (order.status === status) return;
    if (status === 'cancelled' && !window.confirm(`Hủy đơn ${order.code}? Số lượng sẽ được trả lại kho.`)) return;
    setBusyId(order.id);
    try {
      await setOrderStatus(order.id, status);
      push(`Đơn ${order.code}: ${ORDER_STATUS_LABEL[status]}.`, 'success');
      onChanged();
    } catch (err) {
      push(err instanceof Error ? err.message : 'Không đổi được trạng thái.', 'error');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2.5 rounded-xl2 border border-wood-300/30 bg-rice/70 p-3 shadow-sm sm:flex-row sm:flex-wrap sm:items-center">
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          <FilterChip active={filter === 'all'} onClick={() => setFilter('all')} label="Tất cả" count={counts.all} />
          {STATUSES.map((s) => (
            <FilterChip
              key={s}
              active={filter === s}
              onClick={() => setFilter(s)}
              label={ORDER_STATUS_LABEL[s]}
              count={counts[s] || 0}
            />
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm mã đơn, tên, SĐT…"
          aria-label="Tìm đơn hàng"
          className="input-base w-full text-sm sm:ml-auto sm:w-64 lg:w-72"
        />
      </div>

      {loading ? (
        <p className="rounded-xl2 border border-dashed border-wood-300/50 bg-rice/60 py-10 text-center text-sm text-ink/55">Đang tải đơn hàng…</p>
      ) : visible.length === 0 ? (
        <EmptyState title="Chưa có đơn hàng" description="Đơn mới từ khách sẽ xuất hiện ở đây ngay khi được gửi." />
      ) : (
        <div className="space-y-2.5">
          {visible.map((o) => {
            const totalQty = o.items.reduce((s, i) => s + i.qty, 0);
            const open = expanded === o.id;
            return (
              <article key={o.id} className="card-surface card-interactive overflow-hidden">
                <div className="flex flex-wrap items-start gap-3 p-3.5 sm:p-4">
                  <div className="min-w-0 flex-1 basis-[180px]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="break-all font-mono text-sm font-bold text-forest-900">{o.code}</span>
                      <span className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-bold leading-tight ${ORDER_STATUS_TONE[o.status]}`}>
                        {ORDER_STATUS_LABEL[o.status]}
                      </span>
                      {o.paymentMethod === 'transfer' && <Badge tone="cham" className="shrink-0 whitespace-nowrap">VietQR</Badge>}
                    </div>
                    <p className="mt-1 break-words text-sm font-semibold">{o.customerName}</p>
                    <p className="break-words text-[11px] text-ink/55">
                      {o.phone} · {o.classUnit}
                    </p>
                    <p className="break-words text-[11px] text-ink/55">
                      {formatDateTime(o.createdAt)} · {o.items.length} mặt hàng / {totalQty} SP
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="whitespace-nowrap text-base font-extrabold text-cam-600">{formatVND(o.total)}</p>
                    <p className="max-w-[220px] break-words text-[10px] leading-snug text-ink/55">{PAYMENT_LABEL[o.paymentMethod]}</p>
                  </div>

                  <div className="flex w-full flex-wrap items-center gap-1.5 border-t border-wood-300/30 pt-2.5 sm:w-auto sm:justify-end sm:border-0 sm:pt-0">
                    {STATUSES.filter((s) => s !== 'cancelled').map((s) => (
                      <button
                        key={s}
                        type="button"
                        disabled={busyId === o.id || o.status === s}
                        onClick={() => changeStatus(o, s)}
                        className={`min-h-[40px] rounded-lg border px-2.5 text-[11px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600/40 focus-visible:ring-offset-2 disabled:opacity-100 sm:min-h-[36px] ${
                          o.status === s
                            ? 'border-forest-600 bg-forest-600 text-white'
                            : 'border-wood-300/60 bg-white text-ink/65 hover:border-forest-400 hover:bg-forest-50'
                        }`}
                      >
                        {ORDER_STATUS_LABEL[s]}
                      </button>
                    ))}
                    {o.status !== 'cancelled' && (
                      <button
                        type="button"
                        disabled={busyId === o.id}
                        onClick={() => changeStatus(o, 'cancelled')}
                        className="min-h-[40px] rounded-lg border border-thocam-500/40 bg-thocam-500/5 px-2.5 text-[11px] font-semibold text-thocam-700 transition-colors duration-200 hover:bg-thocam-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-thocam-500/40 focus-visible:ring-offset-2 sm:min-h-[36px]"
                      >
                        Hủy
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setExpanded(open ? null : o.id)}
                      className="ml-auto inline-flex min-h-[36px] items-center rounded-lg px-2 py-1.5 text-[11px] font-semibold text-forest-700 transition-colors duration-200 hover:bg-forest-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600/40 focus-visible:ring-offset-2"
                      aria-expanded={open}
                    >
                      {open ? 'Ẩn chi tiết' : 'Chi tiết'}
                    </button>
                  </div>
                </div>

                {open && (
                  <div className="accordion-panel border-t border-wood-300/40 bg-cream/50 p-3 sm:p-4">
                    <div className="scroll-thin overflow-x-auto rounded-lg border border-wood-300/30 bg-white/60"><table className="w-full min-w-[440px] text-xs">
                      <thead>
                        <tr className="text-left text-ink/55">
                          <th className="whitespace-nowrap px-2 py-1.5 text-left font-semibold text-ink/55">Sản phẩm</th>
                          <th className="whitespace-nowrap px-2 py-1.5 text-right font-semibold text-ink/55">Đơn giá</th>
                          <th className="whitespace-nowrap px-2 py-1.5 text-right font-semibold text-ink/55">SL</th>
                          <th className="whitespace-nowrap px-2 py-1.5 text-right font-semibold text-ink/55">Thành tiền</th>
                        </tr>
                      </thead>
                      <tbody>
                        {o.items.map((i) => (
                          <tr key={i.productId} className="border-t border-wood-300/25 transition-colors hover:bg-cream/60">
                            <td className="min-w-[180px] break-words px-2 py-2 align-top">
                              {i.name}
                              <span className="ml-1 text-ink/55">({i.unit})</span>
                            </td>
                            <td className="whitespace-nowrap px-2 py-2 text-right align-top">{formatVND(i.price)}</td>
                            <td className="whitespace-nowrap px-2 py-2 text-right align-top">{i.qty}</td>
                            <td className="whitespace-nowrap px-2 py-2 text-right align-top font-semibold">{formatVND(i.price * i.qty)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table></div>
                    {o.note && (
                      <p className="mt-2 break-words rounded-lg border border-wood-300/25 bg-white px-2.5 py-2 text-[11px] leading-relaxed text-ink/65">
                        <strong>Ghi chú:</strong> {o.note}
                      </p>
                    )}
                    <div className="mt-2.5 flex flex-wrap gap-2 border-t border-wood-300/25 pt-2 text-[11px] text-ink/55">
                      <span>Cập nhật: {formatDateTime(o.updatedAt)}</span>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard.writeText(o.code);
                          push('Đã sao chép mã đơn.', 'success');
                        }}
                        className="inline-flex min-h-[36px] items-center font-semibold text-forest-700 transition-colors duration-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600/40 focus-visible:ring-offset-2"
                      >
                        Sao chép mã đơn
                      </button>
                      <a href={`tel:${normalizePhone(o.phone)}`} className="inline-flex min-h-[36px] items-center font-semibold text-forest-700 transition-colors duration-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600/40 focus-visible:ring-offset-2">
                        Gọi khách
                      </a>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <div className="flex justify-end border-t border-wood-300/25 pt-1">
        <Button variant="ghost" size="sm" onClick={onChanged}>
          Tải lại danh sách
        </Button>
      </div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn('filter-chip min-h-[40px] sm:min-h-[36px]', active && 'filter-chip-active')}
    >
      {label}
      <span className={`min-w-5 whitespace-nowrap rounded-full px-1.5 text-center text-[10px] ${active ? 'bg-white/20' : 'bg-cream'}`}>{count}</span>
    </button>
  );
}
