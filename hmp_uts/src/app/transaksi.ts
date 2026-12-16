import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Transaksi {
  transaksiList: any[] = [];
  biayaAplikasi = 2000;

  constructor(private http: HttpClient) { }

  getJumlahTransaksiHariIni(): number {
    const today = new Date().toDateString();
    return this.transaksiList.filter(t => new Date(t.tanggal).toDateString() === today).length;
  }

  getTotalTransaksiHariIni(): number {
    const today = new Date().toDateString();
    return this.transaksiList
      .filter(t => new Date(t.tanggal).toDateString() === today)
      .reduce((sum, t) => sum + (Number(t.totalNominal) || 0), 0);
  }

  getProdukTerlaris(): { nama: string; totalTerjual: number; url?: string; kategori?: string; harga?: number } {
    const counts = new Map<string, { totalTerjual: number; url?: string; kategori?: string; harga?: number }>();
    for (const trx of this.transaksiList) {
      for (const item of trx.items) {
        const key = item.product?.nama;
        if (!counts.has(key)) {
          counts.set(key, {
            totalTerjual: 0,
            url: item.product?.url,
            kategori: item.product?.kategori,
            harga: item.product?.harga || item.totalHarga / item.jumlah
          });
        }
        counts.get(key)!.totalTerjual += (Number(item.jumlah) || 0);
      }
    }

    let topProduct = { nama: '-', totalTerjual: 0, url: '', kategori: '', harga: 0 };
    for (const [nama, info] of counts.entries()) {
      if (info.totalTerjual > topProduct.totalTerjual) {
        topProduct = {
          nama: nama,
          totalTerjual: info.totalTerjual,
          url: info.url || '',
          kategori: info.kategori || '',
          harga: info.harga || 0
        };
      }
    }
    return topProduct;
  }

  tambahTransaksi(items: any[], totalNominal: number): any {
    const username = localStorage.getItem('app_username') || 'guest';
    const totalItem = items.reduce((acc, item) => acc + (Number(item.jumlah) || 0), 0);
    const subtotal = totalNominal - this.biayaAplikasi;

    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('username', username);
    body.set('totalItem', totalItem.toString());
    body.set('biayaAplikasi', this.biayaAplikasi.toString());
    body.set('subtotal', subtotal.toString());
    body.set('totalNominal', totalNominal.toString());
    body.set('items', JSON.stringify(items));

    return this.http.post(
      "https://ubaya.fun/hybrid/160424033/project_uas/new_transaction.php",
      body.toString(),
      { headers }
    );
  }

  getTransaksiList(): any[] {
    return this.transaksiList;
  }

  getTransaksiDetail(index: number): any {
    return this.transaksiList[index];
  }

  getTotalBarang(items: any[]): number {
    return items.reduce((t, i) => t + (Number(i.jumlah) || 0), 0);
  }

  getTotalHarga(items: any[]): number {
    return items.reduce((t, i) => t + (Number(i.hargaSatuan ?? i.harga) || 0) * (Number(i.jumlah) || 0), 0);
  }

  getTotalBayar(items: any[]): number {
    return this.getTotalHarga(items) + this.biayaAplikasi;
  }


  bayar(items: any[]): any {

    const itemsSiap = items.map(i => {
      const harga = Number(i.hargaSatuan ?? i.harga) || 0;
      const jumlah = Number(i.jumlah) || 0;
      return {
        nama: i.nama,
        kategori: i.kategori,
        jumlah,
        harga,
        totalHarga: harga * jumlah,
        url: i.url || ''
      };
    });

    return this.tambahTransaksi(itemsSiap, this.getTotalBayar(itemsSiap));
  }
  transactionDetail(id: string): Observable<any> {
    return this.http.get(
      "https://ubaya.fun/hybrid/160424033/project_uas/transaction_detail.php?id=" + id
    );
  }
  getAllTransaksi(): Observable<any> {
    const username = localStorage.getItem('app_username');
    const body = new URLSearchParams();
    body.set('username', username || '');
    const urlEncodedData = body.toString();
    console.log('Username yang dikirim:', username);
    return this.http.get(
      "https://ubaya.fun/hybrid/160424033/project_uas/get_transaction.php?" + urlEncodedData);
  }
}
