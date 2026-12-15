import { ChangeDetectorRef, Component, OnInit, OnDestroy } from '@angular/core';
import { Products } from '../products';
import { Router } from '@angular/router';
import { Dexieservice, MyProduct } from '../dexieservice';
import Dexie from 'dexie';
import { ToastController } from '@ionic/angular';
@Component({
  selector: 'app-produk',
  templateUrl: './produk.page.html',
  styleUrls: ['./produk.page.scss'],
  standalone: false,
})
export class ProdukPage implements OnInit, OnDestroy {

  arrProduk: MyProduct[] = [];
  filteredProduk: any[] = [];
  searchProduk: string = '';
  defaultImageUrl = this.products.urldefault;

  kategoriAktif: string = "Semua";
  tipeFilter: string = "Kategori";
  urutkanHarga: string = "semua";
  statusStok: string = "semua";

  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(private products: Products, private router: Router, private cdr: ChangeDetectorRef, 
    private dex: Dexieservice, private toastCtrl: ToastController) {
  }

  private onOnlineHandler = async () => {
    await this.loadProducts();
    this.tampilkanToast('Koneksi kembali online. Data produk diperbarui.', 'success');
  };

  private onOfflineHandler = () => {
    this.tampilkanToast('Anda sedang offline. Menampilkan data tersimpan.', 'warning');
  };

  ngOnInit() {
    window.addEventListener('online', this.onOnlineHandler);
    window.addEventListener('offline', this.onOfflineHandler);
  }

  ngOnDestroy() {
    window.removeEventListener('online', this.onOnlineHandler);
    window.removeEventListener('offline', this.onOfflineHandler);
  }

  ionViewWillEnter() {
    this.loadProducts();
  }

  async tampilkanToast(pesan: string, warna: string) {
    const toast = await this.toastCtrl.create({
      message: pesan,
      duration: 2500,
      position: 'bottom',
      color: warna
    });
    await toast.present();
  }

  async loadProducts() {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();
    try {
      const cache = await this.dex.getAllItems();
      if (cache.length > 0) {
        this.arrProduk = cache;
        this.arrProduk.sort((a, b) => Number(a.id) - Number(b.id)); //dikasi sort supaya tampilan produk pas offline sama dengan pas online
        this.filterProduk();
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    } catch (error) {
      console.error('Error fetching items:', error);
    }

    this.products.productList().subscribe(
      async (data) => {
        this.isLoading = false;
        this.errorMessage = '';
        this.arrProduk = data;
        this.arrProduk.sort((a, b) => Number(a.id) - Number(b.id)); //dikasi sort supaya tampilan produk pas online sama dengan pas offline
        this.filterProduk();
        this.cdr.detectChanges();

        await this.dex.dexieProduct.clear();
        for (const item of data) {
          await this.dex.addItem(
            item.id,
            item.name,
            item.url,
            item.description,
            item.hargabeli,
            item.hargajual,
            item.kategori,
            item.stok
          );
        }
      },
      (error) => {
        this.isLoading = false;
        if (this.arrProduk.length === 0) {
          this.errorMessage = 'Gagal memuat produk. Periksa koneksi internet Anda dan coba lagi.';
        }
        this.cdr.detectChanges();
      }
    );
  }

  filterProduk() {
    const keyword = this.searchProduk.toLowerCase();

    let hasilSementara = this.arrProduk.filter(produk => {
      return produk.name.toLowerCase().includes(keyword);
    });

    if (this.tipeFilter === 'Kategori') {
      hasilSementara = hasilSementara.filter(produk => {
        return this.kategoriAktif === 'Semua' || produk.kategori === this.kategoriAktif;
      });
    }
    else if (this.tipeFilter === 'Stok') {
      hasilSementara = hasilSementara.filter(produk => {
        if (this.statusStok === 'tersedia') return produk.stok > 0;
        if (this.statusStok === 'habis') return produk.stok === 0;
        return true;
      });
    }

    this.filteredProduk = hasilSementara;

    if (this.tipeFilter === 'Harga Beli') {
      if (this.urutkanHarga === 'termurah') {
        this.filteredProduk.sort((a, b) => a.hargabeli - b.hargabeli);
      }
      else if (this.urutkanHarga === 'termahal') {
        this.filteredProduk.sort((a, b) => b.hargabeli - a.hargabeli);
      }
    }
    else if (this.tipeFilter === 'Harga Jual') {
      if (this.urutkanHarga === 'termurah') {
        this.filteredProduk.sort((a, b) => a.hargajual - b.hargajual);
      } else if (this.urutkanHarga === 'termahal') {
        this.filteredProduk.sort((a, b) => b.hargajual - a.hargajual);
      }
    };
  }
  onTipeFilterChange() {
    this.kategoriAktif = 'Semua';
    this.urutkanHarga = 'semua';
    this.statusStok = 'semua';
    this.filterProduk();
  }

  chunkArray(arr: any[], chunkSize: number): any[][] {
    const result = [];
    for (let i = 0; i < arr.length; i += chunkSize) {
      result.push(arr.slice(i, i + chunkSize));
    }
    return result;
  }

  cekKeranjang() {
    this.router.navigate(['/keranjang']);
  }
}
