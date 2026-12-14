import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class Keranjang {
  private readonly keranjangStorageKey = 'keranjangItems';
  private readonly checkoutStorageKey = 'pendingCheckoutItems';
  keranjangItems: any[] = this.loadItems(this.keranjangStorageKey);
  pendingCheckoutItems: any[] = this.loadItems(this.checkoutStorageKey);

  tambahKeKeranjang(produk: any, jumlah: number) {
    console.log('dipanggil:', produk, jumlah);
    if (jumlah <= 0) {
      return;
    }

  
    const totalHarga = produk.hargajual * jumlah;

    this.keranjangItems.push({
      id: produk.id,
      nama: produk.name,
      kategori: produk.kategori,
      url: produk.url,
      hargaSatuan: produk.hargajual,
      totalHarga: totalHarga,
      jumlah: jumlah
    });
    this.simpanKeranjang();
  }
  getKeranjang() {
    return this.keranjangItems;
  }

  simpanKeranjang() {
    localStorage.setItem(this.keranjangStorageKey, JSON.stringify(this.keranjangItems));
  }

  simpanCheckout(items: any[]) {
    this.pendingCheckoutItems = items.map(item => ({ ...item }));
    localStorage.setItem(this.checkoutStorageKey, JSON.stringify(this.pendingCheckoutItems));
  }

  hapusCheckout() {
    this.pendingCheckoutItems = [];
    localStorage.removeItem(this.checkoutStorageKey);
  }

  hapusItemDibayar(itemsDibayar: any[]) {
    for (let i = this.keranjangItems.length - 1; i >= 0; i--) {
      if (itemsDibayar.some(d => d.nama === this.keranjangItems[i].nama)) {
        this.keranjangItems.splice(i, 1);
      }
    }
    this.simpanKeranjang();
  }

  clearKeranjang() {
    this.keranjangItems = [];
    this.simpanKeranjang();
  }

  private loadItems(storageKey: string): any[] {
    const savedItems = localStorage.getItem(storageKey);
    if (!savedItems) {
      return [];
    }

    try {
      const items = JSON.parse(savedItems);
      return Array.isArray(items) ? items : [];
    } catch (error) {
      console.error(`Unable to restore ${storageKey} from local storage.`, error);
      localStorage.removeItem(storageKey);
      return [];
    }
  }
}

