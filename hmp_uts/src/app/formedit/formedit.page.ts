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

  updateproduk() {
    this.products.updateproduk(this.id,
      this.produks.name,
      this.produks.kategori,
      this.produks.url || '',
      this.produks.description,
      this.produks.hargabeli,
      this.produks.hargajual,
      this.produks.stok).subscribe((response: any) => {
        if (response.result === 'success') {
          alert("Produk berhasil diupdate")
          this.router.navigate(['/produk']);
        }
        else {
          alert(response.message)
        }
      })
  }

  deleteproduk(id: any) {
    this.products.deleteproduk(id).subscribe((response: any) => {
      if (response.result === 'success') {
        alert("success")
        this.router.navigate(['/produk'])
      }
      else {
        alert(response.message)
      }
    });
  }


  bisaDiEdit(bagianApa: string) {
    this.tempValue[bagianApa] = this.produks[bagianApa];
    this.editing[bagianApa] = true;
  }

  batalEdit(bagianApa: string) {
    this.produks[bagianApa] = this.tempValue[bagianApa];
    this.editing[bagianApa] = false;
  }

  simpanEdit(bagianApa: string) {
    this.editing[bagianApa] = false;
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
