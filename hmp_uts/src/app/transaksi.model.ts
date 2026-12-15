export interface Product {
  id: number;
  name: string;
  url: string;
  description: string;
  hargabeli: number;
  hargajual: number;
  kategori: string;
  stok: number;
  created_at: string;
}

export interface TransactionItem {
  id: number;
  transaction_id: number;
  product_id: number;
  jumlah: number;
  hargaSatuan: number;
  totalHarga: number;
  product: Product;
}

export interface Transaction {
  id: number;
  username: string;
  tanggal: string;
  totalItem: number;
  biayaAplikasi: number;
  subtotal: number;
  totalNominal: number;
  items: TransactionItem[];
}