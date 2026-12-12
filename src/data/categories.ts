// Nhóm sản phẩm chính thức của gian hàng Hương Sắc Xứ Mường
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
    description: 'Đặc sản, trái cây bản địa, mật ong và đồ uống truyền thống Hòa Bình.',
    tone: 'honey',
  },
  {
    id: 'rau-cu',
    name: 'Rau xanh, củ quả & gia vị',
    shortName: 'Rau củ & gia vị',
    description: 'Rau xanh, củ quả sạch và gia vị thu hái từ các vườn địa phương.',
    tone: 'shoot',
  },
  {
    id: 'gao-kho',
    name: 'Gạo, ngũ cốc & thực phẩm khô',
    shortName: 'Gạo & đồ khô',
    description: 'Gạo đặc sản, các loại hạt, đồ khô và thực phẩm thiết yếu.',
    tone: 'wood',
  },
  {
    id: 'tuoi-song',
    name: 'Thịt, cá & thực phẩm tươi sống',
    shortName: 'Thịt cá & tươi sống',
    description: 'Thịt sạch, cá sông Đà, thủy sản và trứng gà ta tươi ngon trong ngày.',
    tone: 'thocam',
  },
];

export function categoryName(id: string, list: Category[] = CATEGORIES): string {
  return list.find((c) => c.id === id)?.name ?? 'Nhóm khác';
}

export function categoryShortName(id: string, list: Category[] = CATEGORIES): string {
  return list.find((c) => c.id === id)?.shortName ?? 'Khác';
}
