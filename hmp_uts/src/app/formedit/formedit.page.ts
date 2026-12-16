import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router'
import { Products } from '../products';
import { Dexieservice } from '../dexieservice';

@Component({
  selector: 'app-formedit',
  templateUrl: './formedit.page.html',
  styleUrls: ['./formedit.page.scss'],
  standalone: false,
})
export class FormeditPage implements OnInit {

  id = 0;
  produks: any;
  defaultImageUrl = '';
  arr_sellPrice: number[] = [];
  isEditing: boolean = true;
  isStokNegatif: boolean = false;

  tempValue: any = {};

  //variable untuk toast
  isToastOpen: boolean = false;
  toastMessage: string = '';
  toastColor: string = 'danger';

  editing: { [key: string]: boolean } = {
    name: false, kategori: false, description: false, url: false,
    hargabeli: false, hargajual: false, stok: false,
  };

  constructor(private route: ActivatedRoute, private router: Router, private products: Products,
    private cdr: ChangeDetectorRef, private dex: Dexieservice) {
    this.defaultImageUrl = this.products.urldefault;
  }

  ngOnInit() {
    this.arr_sellPrice = this.generateNumberOptions(5000, 100000, 5000);
    this.route.params.subscribe(async params => {
      this.id = params['index'];

      const cache = await this.dex.getItemById(this.id);
      if (cache) {
        this.produks = cache;
        this.cdr.detectChanges();
      }

      this.products.productDetail(this.id).subscribe(
        async (data) => {
          this.produks = data;
          this.cdr.markForCheck();

          await this.dex.addItem(
            this.produks.id,
            this.produks.name,
            this.produks.url,
            this.produks.description,
            this.produks.hargabeli,
            this.produks.hargajual,
            this.produks.kategori,
            this.produks.stok
          );
        }
      );
    });
  }

  munculkanToast(pesan: string, warna: string) {
    this.toastMessage = pesan;
    this.toastColor = warna;
    this.isToastOpen = true;
    this.cdr.detectChanges();
  }


  updateproduk() {
    if (!navigator.onLine) {
      this.munculkanToast('Tidak ada koneksi internet. Gagal mengupdate produk.', 'danger');
      return;
    }
    this.products.updateproduk(this.id,
      this.produks.name,
      this.produks.kategori,
      this.produks.url || '',
      this.produks.description,
      this.produks.hargabeli,
      this.produks.hargajual,
      this.produks.stok).subscribe((response: any) => {
        if (response.result === 'success') {
           this.munculkanToast('Produk berhasil diupdate', 'success');
          this.router.navigate(['/produk']);
        }
        else {
          alert(response.message)
        }
      })
  }

  deleteproduk(id: any) {
    if (!navigator.onLine) {
      this.munculkanToast('Anda sedang offline. Tidak dapat menghapus produk.', 'warning');
      return;
    }
    this.products.deleteproduk(id).subscribe((response: any) => {
      if (response.result === 'success') {
        this.munculkanToast('Produk berhasil dihapus', 'success');
        this.router.navigate(['/produk'])
      }
      else {
        alert(response.message)
      }
    });
  }


  bisaDiEdit(bagianApa: string) {
    if (!navigator.onLine) {
      this.munculkanToast('Anda sedang offline. Tidak dapat mengedit produk.', 'warning');
      return;
    }

    if (bagianApa === 'all') {
      // Simpan salinan data awal sebelum diedit
      this.tempValue['name'] = this.produks.name;
      this.tempValue['kategori'] = this.produks.kategori;
      this.tempValue['description'] = this.produks.description;
      this.tempValue['url'] = this.produks.url;
      this.tempValue['hargabeli'] = this.produks.hargabeli;
      this.tempValue['hargajual'] = this.produks.hargajual;
      this.tempValue['stok'] = this.produks.stok;

      // Aktifkan semua input
      this.editing['name'] = true;
      this.editing['kategori'] = true;
      this.editing['description'] = true;
      this.editing['url'] = true;
      this.editing['hargabeli'] = true;
      this.editing['hargajual'] = true;
      this.editing['stok'] = true;
    } else {
      this.tempValue[bagianApa] = this.produks[bagianApa];
      this.editing[bagianApa] = true;
    }
  }

  batalEdit(bagianApa: string) {
    if (bagianApa === 'all') {
      // Kembalikan semua data ke nilai sebelum diedit
      this.tempValue['name'] = this.produks.name;
      this.tempValue['kategori'] = this.produks.kategori;
      this.tempValue['description'] = this.produks.description;
      this.tempValue['url'] = this.produks.url;
      this.tempValue['hargabeli'] = this.produks.hargabeli;
      this.tempValue['hargajual'] = this.produks.hargajual;
      this.tempValue['stok'] = this.produks.stok;

      // Matikan semua input
      this.editing['name'] = false;
      this.editing['kategori'] = false;
      this.editing['description'] = false;
      this.editing['url'] = false;
      this.editing['hargabeli'] = false;
      this.editing['hargajual'] = false;
      this.editing['stok'] = false;
    } else {
      this.produks[bagianApa] = this.tempValue[bagianApa];
      this.editing[bagianApa] = false;
    }
  }

  simpanEdit(bagianApa: string) {
    if (!navigator.onLine) {
      this.munculkanToast('Anda sedang offline. Gagal menyimpan perubahan produk.', 'danger');
      return;
    }
    if (bagianApa === 'all') {
      this.editing['name'] = false;
      this.editing['kategori'] = false;
      this.editing['description'] = false;
      this.editing['url'] = false;
      this.editing['hargabeli'] = false;
      this.editing['hargajual'] = false;
      this.editing['stok'] = false;
    } else {
      this.editing[bagianApa] = false;
    }
    this.updateproduk();
  }

  generateNumberOptions(start: number, end: number, step: number): number[] {
    const options: number[] = [];
    for (let i = start; i <= end; i += step) {
      options.push(i);
    }
    return options;
  }

  add() {
    this.produks.stok++;
    if (this.produks.stok > 0) this.isStokNegatif = false;
  }

  remove() {
    this.produks.stok--;
    if (this.produks.stok <= 0) this.isStokNegatif = true;
  }

}
