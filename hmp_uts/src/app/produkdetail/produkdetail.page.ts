import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router'
import { Products } from '../products';
import { Keranjang } from '../keranjang';
import { Router } from '@angular/router';
import { Dexieservice } from '../dexieservice';
@Component({
  selector: 'app-produkdetail',
  templateUrl: './produkdetail.page.html',
  styleUrls: ['./produkdetail.page.scss'],
  standalone: false,
})
export class ProdukdetailPage implements OnInit {
  id: number = 0;
  buyAmount = 0;
  sisaStok = 0;
  produks: any;
  isDisabledMinus = true;
  isDisabledPlus = false;
  isDisabledAddToCart = false;
  defaultImageUrl = '';
  isAlertOpen: boolean = false;

  alertButtons = [
    {
      text: 'Lanjut Belanja',
      role: 'cancel',
      handler: () => {
        this.router.navigate(['/produk']);
      }
    },
    {
      text: 'Cek Keranjang',
      role: 'confirm',
      handler: () => {
        this.keranjang.setCheckIdDariProduk(this.produks.id)
        this.router.navigate(['/keranjang']);
      }
    }
  ];

  constructor(private route: ActivatedRoute, private products: Products, private keranjang: Keranjang,
    private cdr: ChangeDetectorRef, private router: Router, private dex: Dexieservice) {
    this.defaultImageUrl = this.products.urldefault;
  }

  ngOnInit() {
    this.route.params.subscribe(async params => {
      this.id = params['index'];

      const cache = await this.dex.getItemById(this.id);
      if (cache) {
        this.produks = cache;
        if (this.produks.stok == 0) this.isDisabledAddToCart = true;
        this.buyAmount = 0;
        if (this.buyAmount <= 0) this.isDisabledMinus = true;
        this.cdr.detectChanges();
      }

      this.products.productDetail(this.id).subscribe(
        async (data) => {
          this.produks = data;
          if (this.produks.stok == 0) this.isDisabledAddToCart = true;
          this.buyAmount = 0;
          if (this.buyAmount <= 0) this.isDisabledMinus = true;
          this.cdr.markForCheck();
        });

      await this.dex.addItem(
        this.produks.id,
        this.produks.name,
        this.produks.url,
        this.produks.description,
        this.produks.hargabeli,
        this.produks.hargajual,
        this.produks.kategori,
        this.produks.stok
      )
    });
  }

  ionViewWillEnter() {
    this.isAlertOpen = false;
  }

  minus() {
    this.buyAmount--;
    if (this.buyAmount <= 0) this.isDisabledMinus = true;
    this.isDisabledPlus = false;
  }
  plus() {
    this.buyAmount++;
    if (this.buyAmount >= this.produks.stok) this.isDisabledPlus = true;
    this.isDisabledMinus = false;
  }
  tambahKeranjang() {
    if (!this.produks.url) {
      this.produks.url = this.defaultImageUrl;
    }
    this.keranjang.tambahKeKeranjang(
      this.produks,
      this.buyAmount,
    );
    if (this.produks.stok == 0) this.isDisabledAddToCart = true;
    this.isAlertOpen = true;
    this.cdr.detectChanges();
  }

  ionViewWillLeave() {
    this.isAlertOpen = false;
  }


}