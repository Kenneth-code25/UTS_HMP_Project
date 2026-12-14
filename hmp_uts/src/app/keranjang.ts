import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class Keranjang {
  private readonly keranjangStorageKey = 'keranjangItems'; //readonly artinya tidak bisa diubah
  private readonly checkoutStorageKey = 'pendingCheckoutItems';
  keranjangItems: any[] = this.loadItems(this.keranjangStorageKey);
  pendingCheckoutItems: any[] = this.loadItems(this.checkoutStorageKey);
  checkIdDariProduk: number | null = null;

  tambahKeKeranjang(produk: any, jumlah: number) {
    if (jumlah <= 0) {
      return;
    }
    const stokTersedia = Number(produk.stok);
    const hargaSatuan = Number(produk.hargajual);
    const idProduk = Number(produk.id);

    // Cek apakah produk yang sama sudah ada di keranjang
    const itemSudahAda = this.keranjangItems.find(
      (item: any) => Number(item.id_produk) === idProduk
    );

    if (itemSudahAda) {
      // Tambahkan jumlahnya tapi batasi maksimal sesuai stok database
      const jumlahBaru = itemSudahAda.jumlah + jumlah;
      itemSudahAda.jumlah = jumlahBaru > stokTersedia ? stokTersedia : jumlahBaru; //kalau jumlahnya melebihi stok pake stokTersedia
      itemSudahAda.stok = stokTersedia;
      itemSudahAda.totalHarga = itemSudahAda.hargaSatuan * itemSudahAda.jumlah;
    } else {
      const jumlahValid = jumlah > stokTersedia ? stokTersedia : jumlah;
      const totalHarga = hargaSatuan * jumlahValid;

      this.keranjangItems.push({
        id_produk: idProduk,
        nama: produk.name,
        kategori: produk.kategori,
        url: produk.url,
        hargaSatuan: hargaSatuan,
        totalHarga: totalHarga,
        jumlah: jumlahValid,
        stok: stokTersedia // <-- simpan batas stok dari database
      });
    }

    this.simpanKeranjang();
  }
  getKeranjang() {
    this.keranjangItems = this.loadItems(this.keranjangStorageKey);
    return this.keranjangItems;
  }

  simpanKeranjang() {
    //JSON.strigify digunakan untuk merubah array ke teks biasa(string berformat JSON)
    localStorage.setItem(this.keranjangStorageKey, JSON.stringify(this.keranjangItems));
  }

  simpanCheckout(items: any[]) {
    this.pendingCheckoutItems = [];
    for (let i = 0; i < items.length; i++) {
      let dataBaru = {
        id: items[i].id_produk,
        nama: items[i].nama,
        kategori: items[i].kategori,
        url: items[i].url,
        hargaSatuan: items[i].hargaSatuan,
        totalHarga: items[i].totalHarga,
        jumlah: items[i].jumlah
      };

      this.pendingCheckoutItems.push(dataBaru);
    }
    //JSON.strigify digunakan untuk merubah array ke teks biasa(string berformat JSON)
    localStorage.setItem(this.checkoutStorageKey, JSON.stringify(this.pendingCheckoutItems));
  }

  hapusCheckout() {
    this.pendingCheckoutItems = [];
    localStorage.removeItem(this.checkoutStorageKey);
  }


  //method hapusItemDibayar itu untuk mengeluarkan barang yang sudah dibayar tanpa menghapus item lain yg belum dibayar
  hapusItemDibayar(itemsDibayar: any[]) {
    let sisaKeranjang: any[] = [];
    for (let i = 0; i < this.keranjangItems.length; i++) {
      let sudahDibayar = false;
      for (let j = 0; j < itemsDibayar.length; j++) {
        if (itemsDibayar[j].id_produk === this.keranjangItems[i].id_produk) {
          sudahDibayar = true;
          break;
        }
      }
      // Jika belum dibayar, masukkan ke array sisaKeranjang
      if (!sudahDibayar) {
        sisaKeranjang.push(this.keranjangItems[i]);
      }
    }
    this.keranjangItems = sisaKeranjang;
    this.simpanKeranjang(); //simpan keranjang buat nyimpen ke localstorage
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
      //JSON.parse digunakan untuk merubah string menjadi array JSON
      const items = JSON.parse(savedItems);
      if (Array.isArray(items)) { //ini buat ngecek apakah nilai dari items itu merupakan Array ato bukan
        return items;
      } else {
        return [];
      }
    } catch (error) {
      console.error(`Unable to restore ${storageKey} from local storage.`, error);
      localStorage.removeItem(storageKey);
      return [];
    }
  }

  setCheckIdDariProduk(id_produk: number){
    this.checkIdDariProduk = Number(id_produk);
  }
}

