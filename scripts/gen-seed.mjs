// Sinh supabase/seed.sql từ src/data/products.ts
// Chạy: node scripts/gen-seed.mjs
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const root = process.cwd();
const tmp = path.join(os.tmpdir(), `hsxm-seed-${Date.now()}.mjs`);

await esbuild.build({
  entryPoints: [path.join(root, 'src/data/products.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: tmp,
  logLevel: 'error',
});

const { SEED_PRODUCTS } = await import(`file://${tmp.replace(/\\/g, '/')}`);

const q = (v) => `'${String(v ?? '').replace(/'/g, "''")}'`;
const arr = (list) => `array[${(list || []).map(q).join(', ')}]::text[]`;
const num = (n) => String(Math.round(Number(n) || 0));

const cols = [
  'id',
  'slug',
  'name',
  'category_id',
  'district',
  'commune',
  'ethnicities',
  'image_alt',
  'description',
  'nutrition',
  'safety',
  'storage',
  'unit',
  'market_min',
  'market_max',
  'import_price',
  'cost_known',
  'image_url',
  'market_location',
  'status',
  'source',
  'price',
  'stock',
  'featured',
  'certs',
];

const values = SEED_PRODUCTS.map((p) =>
  [
    q(p.id),
    q(p.slug),
    q(p.name),
    q(p.categoryId),
    q(p.district),
    q(p.commune),
    arr(p.ethnicities),
    q(p.imageAlt),
    q(p.description),
    q(p.nutrition),
    q(p.safety),
    q(p.storage),
    q(p.unit),
    num(p.marketMin),
    num(p.marketMax),
    num(p.importPrice),
    p.costKnown === false ? 'false' : 'true',
    q(p.imageUrl),
    q(p.marketLocation),
    q(p.status),
    q(p.source),
    num(p.price),
    num(p.stock),
    p.featured ? 'true' : 'false',
    arr(p.certs),
  ].join(', '),
);

const totals = SEED_PRODUCTS.reduce(
  (acc, p) => {
    acc.qty += p.stock;
    acc.revenue += p.price * p.stock;
    acc.cost += p.importPrice * p.stock;
    return acc;
  },
  { qty: 0, revenue: 0, cost: 0 },
);

const fmt = (n) => n.toLocaleString('vi-VN');

const sql = `-- ============================================================
-- HƯƠNG SẮC XỨ MƯỜNG – DỮ LIỆU CHÍNH THỨC ${SEED_PRODUCTS.length} SẢN PHẨM
-- Sinh tự động từ src/data/products.ts – KHÔNG sửa tay file này.
-- Chạy SAU khi đã chạy supabase/schema.sql.
--
-- Kiểm tra sau khi chạy:
--   select count(*) from public.products where source = 'default' and status <> 'hidden'; -- ${SEED_PRODUCTS.length}
--   select sum(stock), sum(price*stock), sum(import_price*stock) from public.products where status <> 'hidden';
--   → ${fmt(totals.qty)} đơn vị · doanh thu ${fmt(totals.revenue)} đ · vốn ${fmt(totals.cost)} đ
-- ============================================================

update public.products set status = 'hidden' where source = 'default' and id not like 'survey-%' and status <> 'hidden';

insert into public.products (${cols.join(', ')})
values
${values.map((v) => `  (${v})`).join(',\n')}
on conflict (id) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  district = excluded.district,
  commune = excluded.commune,
  ethnicities = excluded.ethnicities,
  image_alt = excluded.image_alt,
  description = excluded.description,
  nutrition = excluded.nutrition,
  safety = excluded.safety,
  storage = excluded.storage,
  unit = excluded.unit,
  market_min = excluded.market_min,
  market_max = excluded.market_max,
  import_price = excluded.import_price,
  cost_known = excluded.cost_known,
  image_url = excluded.image_url,
  market_location = excluded.market_location,
  status = excluded.status,
  price = excluded.price,
  stock = greatest(public.products.stock, excluded.stock, public.products.sold + 50),
  featured = excluded.featured,
  certs = excluded.certs;

-- Cho phép chạy lại nhiều lần để cập nhật danh mục chính thức mà vẫn giữ nguyên số đã bán và lịch sử đơn hàng.
`;

const out = path.join(root, 'supabase', 'seed.sql');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, sql, 'utf8');
fs.unlinkSync(tmp);

console.log(`Đã tạo ${out}`);
console.log(`Sản phẩm: ${SEED_PRODUCTS.length} | SL: ${fmt(totals.qty)} | DT: ${fmt(totals.revenue)} | Vốn: ${fmt(totals.cost)}`);
