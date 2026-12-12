import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { hasSupabase, supabase } from '@/lib/supabase';

const ID_KEY = 'hsxm:analytics:visitor';
const CONSENT_KEY = 'hsxm:analytics:consent';
const LOCAL_KEY = 'hsxm:analytics:local';
const RETENTION_DAYS = 90;
type LocalDay = { views: number; visitors: string[] };
type LocalTraffic = Record<string, LocalDay>;
type Consent = 'granted' | 'denied' | null;

function browserId(): string {
  try {
    const stored = localStorage.getItem(ID_KEY);
    if (stored && /^[0-9a-f-]{36}$/i.test(stored)) return stored;
    const id = crypto.randomUUID();
    try { localStorage.setItem(ID_KEY, id); } catch { /* Use an ephemeral ID when storage is unavailable. */ }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

function readLocalTraffic(): LocalTraffic {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}');
    const stored: LocalTraffic = {};
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      for (const [day, value] of Object.entries(parsed)) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(day) && value && typeof value === 'object' && !Array.isArray(value)) {
          const row = value as Partial<LocalDay>;
          if (typeof row.views === 'number' && Number.isFinite(row.views) && row.views >= 0 && Array.isArray(row.visitors) && row.visitors.every((id) => typeof id === 'string')) {
            stored[day] = { views: row.views, visitors: row.visitors };
          }
        }
      }
    }
    const cutoff = new Date();
    cutoff.setUTCDate(cutoff.getUTCDate() - RETENTION_DAYS + 1);
    const oldestDay = cutoff.toISOString().slice(0, 10);
    const retained = Object.fromEntries(Object.entries(stored).filter(([day]) => day >= oldestDay));
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(retained)); } catch { /* Keep the in-memory result. */ }
    return retained;
  } catch {
    return {};
  }
}

export function AnalyticsTracker() {
  const { pathname } = useLocation();
  const [consent, setConsent] = useState<Consent>(() => {
    try { return localStorage.getItem(CONSENT_KEY) === 'granted' ? 'granted' : localStorage.getItem(CONSENT_KEY) === 'denied' ? 'denied' : null; }
    catch { return 'denied'; }
  });

  useEffect(() => {
    if (consent !== 'granted' || pathname.startsWith('/admin')) return;
    const path = pathname.slice(0, 120) || '/';
    try {
      const id = browserId();
      if (hasSupabase && supabase) {
        void supabase.rpc('track_page_view', { p_visitor_id: id, p_path: path }).then(({ error }) => {
          if (error) console.warn('Analytics write failed');
        }).then(undefined, () => undefined);
      } else {
        const today = new Date().toISOString().slice(0, 10);
        const all = readLocalTraffic();
        const row = all[today] || { views: 0, visitors: [] };
        row.views += 1;
        if (!row.visitors.includes(id)) row.visitors.push(id);
        all[today] = row;
        try { localStorage.setItem(LOCAL_KEY, JSON.stringify(all)); } catch { /* Tracking is best-effort when storage is full or blocked. */ }
      }
    } catch {
      // Analytics is best-effort and must never block navigation.
    }
  }, [consent, pathname]);

  function chooseConsent(value: Exclude<Consent, null>) {
    try { localStorage.setItem(CONSENT_KEY, value); } catch { /* Keep this choice for the current page only. */ }
    setConsent(value);
  }

  if (consent !== null || pathname.startsWith('/admin')) return null;
  return (
    <aside className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-2xl rounded-xl2 border border-wood-300/60 bg-rice p-4 shadow-card" aria-label="Thông báo thống kê truy cập">
      <p className="text-sm font-semibold text-ink">Thống kê truy cập tùy chọn</p>
      <p className="mt-1 text-xs leading-relaxed text-ink/65">Nếu đồng ý, trang ghi nhận lượt xem và một mã trình duyệt ngẫu nhiên để đếm trình duyệt duy nhất. Ứng dụng không lưu IP hay thông tin cá nhân; mã được lưu trên trình duyệt và có thể xóa bằng cách xóa dữ liệu trang web. Bạn có thể từ chối.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => chooseConsent('granted')} className="min-h-10 rounded-lg bg-forest-700 px-3 text-xs font-semibold text-white">Đồng ý thống kê</button>
        <button type="button" onClick={() => chooseConsent('denied')} className="min-h-10 rounded-lg border border-wood-300 px-3 text-xs font-semibold text-ink">Không đồng ý</button>
      </div>
    </aside>
  );
}

export type TrafficSummary = { pageviews: number; uniqueVisitors: number; pageviewsToday: number; uniqueVisitorsToday: number; source: 'Hệ thống trực tuyến' | 'Thiết bị hiện tại' };

export async function getTrafficSummary(): Promise<TrafficSummary> {
  if (hasSupabase && supabase) {
    try {
      const { data, error } = await supabase.rpc('get_traffic_summary');
      if (!error) {
        const row = data?.[0] || {};
        return { pageviews: Number(row.pageviews || 0), uniqueVisitors: Number(row.unique_visitors || 0), pageviewsToday: Number(row.pageviews_today || 0), uniqueVisitorsToday: Number(row.unique_visitors_today || 0), source: 'Hệ thống trực tuyến' };
      }
    } catch { /* Fall back to device-local data. */ }
  }
  const all = readLocalTraffic();
  const today = all[new Date().toISOString().slice(0, 10)] || { views: 0, visitors: [] };
  const visitors = new Set(Object.values(all).flatMap((row) => row.visitors));
  return { pageviews: Object.values(all).reduce((sum, row) => sum + row.views, 0), uniqueVisitors: visitors.size, pageviewsToday: today.views, uniqueVisitorsToday: today.visitors.length, source: 'Thiết bị hiện tại' };
}
