import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Products } from '../products';
import { Dexieservice, MyProduct } from '../dexieservice';

@Component({
  selector: 'app-editproduk',
  templateUrl: './editproduk.page.html',
  styleUrls: ['./editproduk.page.scss'],
  standalone: false,
})
export class EditprodukPage implements OnInit {

  arrProduk: MyProduct[] = [];
  defaultImageUrl = this.products.urldefault;; // URL gambar default
  chunkedProduct: any[][] = [];
  constructor(private products: Products, private cdr: ChangeDetectorRef, private dex: Dexieservice) { }

  ngOnInit() {
  }

  ionViewWillEnter() {
    this.loadProducts();
  }

  async loadProducts() {
    try {
      const cache = await this.dex.getAllItems();
      if (cache.length > 0) {
        this.arrProduk = cache;
        this.arrProduk.sort((a, b) => Number(a.id) - Number(b.id)); //dikasi sort supaya tampilan produk pas offline sama dengan pas online
        this.cdr.detectChanges();
      }
    } catch (error) {
      console.error('Error fetching items:', error);
    }

    this.products.productList().subscribe(async (data) => {
      this.arrProduk = data;
      this.arrProduk.sort((a, b) => Number(a.id) - Number(b.id)); //dikasi sort supaya tampilan produk pas online sama dengan pas offline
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
    });
  }

  chunkArray(arr: any[], chunkSize: number): any[][] {
    const result = [];
    for (let i = 0; i < arr.length; i += chunkSize) {
      result.push(arr.slice(i, i + chunkSize));
    }
    return result;
  }

}
