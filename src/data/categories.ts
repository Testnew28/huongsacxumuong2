// Nhóm sản phẩm dùng cho danh mục khảo sát chợ
export interface Category {
  id: string;
  name: string;
  shortName: string;
  description: string;
  tone: string;
}

export const CATEGORIES: Category[] = [
  {
    id: 'trai-cay',
    name: 'Trái cây, đặc sản & đồ uống',
    shortName: 'Đặc sản & đồ uống',
    description: 'Đặc sản, hoa quả, mật ong và đồ uống ghi nhận trong khảo sát chợ.',
    tone: 'honey',
  },
  {
    id: 'rau-cu',
    name: 'Rau xanh, củ quả & gia vị',
    shortName: 'Rau củ & gia vị',
    description: 'Rau củ và gia vị theo danh mục khảo sát.',
    tone: 'shoot',
  },
  {
    id: 'gao-kho',
    name: 'Gạo, ngũ cốc & thực phẩm khô',
    shortName: 'Gạo & đồ khô',
    description: 'Gạo, các loại đậu, đồ khô và thực phẩm đóng gói khảo sát.',
    tone: 'wood',
  },
  {
    id: 'tuoi-song',
    name: 'Thịt, cá & thực phẩm tươi sống',
    shortName: 'Thịt cá & tươi sống',
    description: 'Thịt, cá, thủy sản và trứng ghi nhận tại các chợ khảo sát.',
    tone: 'thocam',
  },
];

export function categoryName(id: string, list: Category[] = CATEGORIES): string {
  return list.find((c) => c.id === id)?.name ?? 'Nhóm khác';
}

export function categoryShortName(id: string, list: Category[] = CATEGORIES): string {
  return list.find((c) => c.id === id)?.shortName ?? 'Khác';
}
