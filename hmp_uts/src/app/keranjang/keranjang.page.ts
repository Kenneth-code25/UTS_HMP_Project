import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Keranjang } from '../keranjang';
import { Products } from '../products';
import { Router } from '@angular/router';
import { customPageTransition } from '../page-animations';

@Component({
  selector: 'app-keranjang',
  templateUrl: './keranjang.page.html',
  styleUrls: ['./keranjang.page.scss'],
  standalone: false,
})
export class KeranjangPage implements OnInit {

  constructor(
    private keranjang: Keranjang,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  arrayKeranjang: any[] = [];
  isPilihSemua: boolean = false;
  totalBelanja: number = 0;
  totalJumlahBarang: number = 0;
  isAlertHapusOpen = false;

  ngOnInit() {
    this.refreshHalaman();
    this.cdr.detectChanges();
  }

  ionViewWillEnter() {
    this.refreshHalaman();
    this.cdr.detectChanges();
  }

  refreshHalaman() {
    this.arrayKeranjang = this.keranjang.getKeranjang();

    if (this.keranjang.checkIdDariProduk !== null) {
      for (let i = 0; i < this.arrayKeranjang.length; i++) {
        if (Number(this.arrayKeranjang[i].id_produk) === this.keranjang.checkIdDariProduk) {
          this.arrayKeranjang[i].selected = true;
        }
      }
      // Reset kembali agar tidak otomatis tercentang terus saat buka keranjang lewat drawer
      this.keranjang.checkIdDariProduk = null;
    }

    this.hitungTotal();
  }

  tambahJumlah(item: any) {
    if (item.jumlah < item.stok) {
      item.jumlah++;
      this.hitungTotal();
      this.keranjang.simpanKeranjang(); //buat nyimpen ke lokalStoragenya keranjang
    }
  }


  kurangJumlah(item: any) {
    if (item.jumlah > 1) {
      item.jumlah--;
      this.hitungTotal();
      this.keranjang.simpanKeranjang(); //buat nyimpen ke lokalStoragenya keranjang
    }
  }


  hapusItem(item: any) {
    const index = this.arrayKeranjang.indexOf(item);
    if (index > -1) {
      this.arrayKeranjang.splice(index, 1);
    }
    this.hitungTotal();
  }

  hitungTotal() {
    let total = 0;
    let jumlahItem = 0;
    let semuaTerpilih = true;

    if (this.arrayKeranjang.length === 0) {
      semuaTerpilih = false;
    }

    this.arrayKeranjang.forEach(item => {
      if (item.selected) {
        total += item.hargaSatuan * item.jumlah;
        jumlahItem += item.jumlah;
      } else {
        semuaTerpilih = false;
      }
    });

    this.totalBelanja = total;
    this.totalJumlahBarang = jumlahItem;
    this.isPilihSemua = semuaTerpilih;
    this.keranjang.simpanKeranjang();
  }

  prosesBeli() {
    const items = this.arrayKeranjang.filter(item => item.selected);
    if (items.length === 0) return;

    this.keranjang.simpanCheckout(items);
    this.arrayKeranjang = this.arrayKeranjang.filter(item => !item.selected);
    this.keranjang.keranjangItems = this.arrayKeranjang;
    this.keranjang.simpanKeranjang();
    this.hitungTotal();

    this.router.navigate(['/transaksi']);
  }

  pilihSemuaBarang() {
    this.arrayKeranjang.forEach(item => {
      item.selected = this.isPilihSemua;
    });
    this.hitungTotal();
  }

  hapusTerpilih() {
    let sisaKeranjang: any[] = [];
    for (let i = 0; i < this.arrayKeranjang.length; i++) {
      // Jika TIDAK dipilih (selected = false), pertahankan di keranjang
      if (!this.arrayKeranjang[i].selected) {
        sisaKeranjang.push(this.arrayKeranjang[i]);
      }
    }
    this.arrayKeranjang = sisaKeranjang;
    this.keranjang.keranjangItems = sisaKeranjang; // Penting agar simpanKeranjang() di dalam hitungTotal() ikut ter-update
    this.hitungTotal();
  }
}