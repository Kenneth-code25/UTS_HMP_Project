import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Transaksi } from '../transaksi';
import { Keranjang } from '../keranjang';
import { Products } from '../products';

@Component({
  selector: 'app-transaksi',
  templateUrl: './transaksi.page.html',
  styleUrls: ['./transaksi.page.scss'],
  standalone: false,
})
export class TransaksiPage implements OnInit {
  items: any[] = [];
  nota: any = null;
  sudahBayar = false;
  waktuPesan = new Date();
  isAlertBayarOpen = false;
  username: string = "";

  // Deklarasi variabel toast
  isToastOpen: boolean = false;
  toastMessage: string = '';
  toastColor: string = 'danger';

  constructor(private router: Router, private transaksiService: Transaksi, private keranjangService: Keranjang,
    private products: Products, private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.items = this.keranjangService.pendingCheckoutItems;
    this.username = localStorage.getItem('username') || '';
    console.log('Isi items', this.items)
    if (this.items.length === 0) {
      this.router.navigate(['/keranjang'], { replaceUrl: true });
    }
    this.cdr.detectChanges();
  }

  ionViewWillEnter() {
    this.items = this.keranjangService.pendingCheckoutItems;
    this.username = localStorage.getItem('username') || '';
    console.log('Isi items', this.items)
    if (this.items.length === 0) {
      this.router.navigate(['/keranjang'], { replaceUrl: true });
    }
    this.cdr.detectChanges();
  }


  tampilkanToast(pesan: string, warna: string) {
    this.toastMessage = pesan;
    this.toastColor = warna;
    this.isToastOpen = true;
    this.cdr.detectChanges();
  }

  get biayaAplikasi() { return this.transaksiService.biayaAplikasi; }
  get totalBarang() { return this.transaksiService.getTotalBarang(this.items); }
  get totalHarga() { return this.transaksiService.getTotalHarga(this.items); }
  get totalBayar() { return this.transaksiService.getTotalBayar(this.items); }

  bayar() {
    if (!navigator.onLine) {
      this.tampilkanToast('Anda sedang offline. Hubungkan ke internet untuk membayar transaksi.', 'warning');
      return;
    }
    this.transaksiService.tambahTransaksi(this.items, this.totalBayar)
      .subscribe((res: any) => {
        if (res.result === 'success') {
          this.nota = {
            id: res.id,
            tanggal: new Date(),
            totalItem: this.totalBarang,
            totalNominal: this.totalBayar,
            items: this.items.map(i => ({
              nama: i.nama,
              jumlah: i.jumlah,
              harga: i.hargaSatuan,
              totalHarga: i.hargaSatuan * i.jumlah
            }))
          };

          this.keranjangService.hapusItemDibayar(this.items);
          this.keranjangService.hapusCheckout();

          this.items.forEach(i => {
            const produk = this.products.produk.find((p: any) => p.name === i.nama);
            if (produk) {
              produk.stok = Math.max(0, produk.stok - i.jumlah);
            }
          });

          this.sudahBayar = true;
          this.cdr.detectChanges();
        } else {
          alert('Gagal menyimpan transaksi: ' + res.message);
        }
      });
  }

  kembaliBelanja() {
    this.router.navigate(['/produk'], { replaceUrl: true });
  }
}