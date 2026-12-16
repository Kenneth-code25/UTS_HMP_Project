import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Products } from '../products';
import { Keranjang } from '../keranjang';
import { Transaksi } from '../transaksi';
import { Router } from '@angular/router';

export interface DashboardProduk {
  id: string | number;
  name: string;
  kategori: string;
  stok: number;
  hargabeli: number;
  hargajual: number;
  url?: string;
}

export interface DashboardTransaksiItem {
  product_id?: string | number;
  name?: string;
  jumlah: number;
  hargaSatuan: number;
  product?: {
    name: string;
    kategori?: string;
  };
}

export interface DashboardTransaksi {
  id: string;
  tanggal: string;
  totalNominal: number;
  items: DashboardTransaksiItem[];
}

export interface ProdukTerlaris {
  nama: string;
  totalTerjual: number;
  url?: string;
  kategori?: string;
  harga?: number;
}

export interface KategoriSummary {
  nama: string;
  totalItem: number;
  totalStok: number;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false,
})
export class DashboardPage implements OnInit {

  arrProduk: DashboardProduk[] = [];
  arrTransaksi: DashboardTransaksi[] = [];
  arrayKeranjang: { jumlah: number; totalHarga: number }[] = [];
  defaultImageUrl: string = '';

  isLoading: boolean = false;

  constructor(
    private products: Products,
    private keranjang: Keranjang,
    private transaksiService: Transaksi,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.defaultImageUrl = this.products.urldefault;
  }

  ionViewWillEnter() {
    this.arrayKeranjang = this.keranjang.keranjangItems;
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.products.productList().subscribe(
      (res: DashboardProduk[] | { data?: DashboardProduk[] }) => {
        this.arrProduk = Array.isArray(res) ? res : (res.data || []);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      (err: unknown) => {
        console.error('Gagal memuat produk dashboard:', err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    );

    this.transaksiService.getAllTransaksi().subscribe(
      (res: DashboardTransaksi[] | { data?: DashboardTransaksi[] }) => {
        const raw: DashboardTransaksi[] = Array.isArray(res) ? res : (res.data || []);
        const hasil: DashboardTransaksi[] = [];
        for (const t of raw) {
          hasil.push({
            id: t.id,
            tanggal: t.tanggal,
            totalNominal: t.totalNominal,
            items: t.items || []
          });
        }
        this.arrTransaksi = hasil;
        this.cdr.detectChanges();
      },
      (err: unknown) => {
        console.error('Gagal memuat transaksi dashboard:', err);
        this.cdr.detectChanges();
      }
    );
  }

  get jumlahProduk(): number {
    return this.arrProduk.length;
  }

  private get transaksiHariIniList(): DashboardTransaksi[] {
    const todayStr: string = new Date().toISOString().slice(0, 10);
    return this.arrTransaksi.filter((t: DashboardTransaksi) => {
      if (!t.tanggal) return false;
      return String(t.tanggal).slice(0, 10) === todayStr;
    });
  }

  get totalTransaksiHariIni(): number {
    return this.transaksiHariIniList.reduce(
      (total: number, t: DashboardTransaksi) => total + (Number(t.totalNominal) || 0),
      0
    );
  }

  get jumlahTransaksiHariIni(): number {
    return this.transaksiHariIniList.length;
  }

  get produkTerlaris(): ProdukTerlaris {
    if (this.arrTransaksi.length === 0) {
      return { nama: 'Belum ada penjualan', totalTerjual: 0 };
    }

    const salesRecord: { [nama: string]: ProdukTerlaris } = {};

    for (const trx of this.arrTransaksi) {
      const items: DashboardTransaksiItem[] = trx.items || [];
      for (const item of items) {
        const namaProduk: string = item.product?.name || item.name || 'Produk Tanpa Nama';
        const qty: number = Number(item.jumlah) || 0;

        if (!salesRecord[namaProduk]) {
          const produkMatch: DashboardProduk | undefined = this.arrProduk.find(
            (p: DashboardProduk) => p.name === namaProduk || p.id === item.product_id
          );
          salesRecord[namaProduk] = {
            nama: namaProduk,
            totalTerjual: 0,
            kategori: produkMatch?.kategori || '',
            harga: Number(produkMatch?.hargajual || item.hargaSatuan || 0),
            url: produkMatch?.url || ''
          };
        }

        salesRecord[namaProduk].totalTerjual += qty;
      }
    }

    let terlaris: ProdukTerlaris = { nama: 'Belum ada penjualan', totalTerjual: 0 };
    for (const nama in salesRecord) {
      if (salesRecord[nama].totalTerjual > terlaris.totalTerjual) {
        terlaris = salesRecord[nama];
      }
    }

    return terlaris;
  }

  get totalStok(): number {
    return this.arrProduk.reduce((total: number, p: DashboardProduk) => total + (Number(p.stok) || 0), 0);
  }

  get totalNilaiAset(): number {
    return this.arrProduk.reduce(
      (total: number, p: DashboardProduk) => total + ((Number(p.hargabeli) || 0) * (Number(p.stok) || 0)),
      0
    );
  }

  get produkStokHabis(): DashboardProduk[] {
    return this.arrProduk.filter((p: DashboardProduk) => Number(p.stok) === 0);
  }

  get produkStokMenipis(): DashboardProduk[] {
    return this.arrProduk.filter((p: DashboardProduk) => Number(p.stok) > 0 && Number(p.stok) <= 5);
  }

  get summaryKategori(): KategoriSummary[] {
    const hasil: KategoriSummary[] = [];

    for (const p of this.arrProduk) {
      const kat: string = p.kategori || 'Lainnya';
      const existing: KategoriSummary | undefined = hasil.find((item: KategoriSummary) => item.nama === kat);

      if (existing) {
        existing.totalItem += 1;
        existing.totalStok += (Number(p.stok) || 0);
      } else {
        hasil.push({
          nama: kat,
          totalItem: 1,
          totalStok: Number(p.stok) || 0
        });
      }
    }

    return hasil;
  }

  get totalItemKeranjang(): number {
    return this.arrayKeranjang.reduce((total: number, item: { jumlah: number }) => total + (Number(item.jumlah) || 0), 0);
  }

  get totalNominalKeranjang(): number {
    return this.arrayKeranjang.reduce((total: number, item: { totalHarga: number }) => total + (Number(item.totalHarga) || 0), 0);
  }

  formatRupiah(nilai: number): string {
    return 'Rp' + (nilai || 0).toLocaleString('id-ID');
  }

  cekKeranjang() {
    this.router.navigate(['/keranjang']);
  }

  getKategoriIcon(kategori: string): string {
    switch (kategori?.toLowerCase()) {
      case 'makanan':
        return 'fast-food-outline';
      case 'minuman':
        return 'wine-outline';
      case 'peralatan makan':
        return 'restaurant-outline';
      case 'elektronik':
        return 'hardware-chip-outline';
      default:
        return 'pricetag-outline';
    }
  }
}