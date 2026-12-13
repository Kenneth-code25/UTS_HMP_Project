import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router'
import { Products } from '../products';
import { Keranjang } from '../keranjang';
@Component({
  selector: 'app-produkdetail',
  templateUrl: './produkdetail.page.html',
  styleUrls: ['./produkdetail.page.scss'],
  standalone: false,
})
export class ProdukdetailPage implements OnInit {
id:number =0;
buyAmount = 0;
sisaStok=0;
produks : any;
isDisabledMinus = true;
isDisabledPlus = false;
isDisabledAddToCart = false;
defaultImageUrl = this.products.urldefault;
  constructor(private route: ActivatedRoute, private products: Products, private keranjang: Keranjang, private cdr: ChangeDetectorRef) { }
  ngOnInit() {
     this.route.params.subscribe(params => {
      this.id = params['index']
      this.products.productDetail(this.id).subscribe(
        (data) => {
          this.produks = data;
          if (this.produks.stok == 0) this.isDisabledAddToCart = true;
          this.buyAmount=0;
          if(this.buyAmount <= 0) this.isDisabledMinus = true;
          this.cdr.markForCheck();
      });
    });
  }
  
  minus(){
    this.buyAmount--;
   if(this.buyAmount <= 0) this.isDisabledMinus = true;
   this.isDisabledPlus = false;
  }
plus(){  
     this.buyAmount++;
     if(this.buyAmount >= this.produks.stok) this.isDisabledPlus = true;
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
  alert('Berhasil menambahkan ke keranjang');
}
}