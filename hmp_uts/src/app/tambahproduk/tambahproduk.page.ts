import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Products } from '../products';
import { Router } from '@angular/router';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

@Component({
  selector: 'app-tambahproduk',
  templateUrl: './tambahproduk.page.html',
  styleUrls: ['./tambahproduk.page.scss'],
  standalone: false,
})
export class TambahprodukPage implements OnInit {
  add_name: string = "";
  add_kategori: string = "";
  add_url: string = "";
  add_desc: string = "";
  add_buyPrice: number = 0;

  arr_sellPrice: number[] = [];
  add_sellPrice: number = 0;
  add_stok: number = 0;

  isStokNegatif: boolean = true;
  err_name: string = "";
  err_kategori: string = "";
  err_url: string = "";
  err_desc: string = "";
  err_hargabeli: string = "";
  err_hargajual: string = "";

  alertHeader: string = "";
  alertMessage: string = "";
  public alertButtons: any = ['OK'];
  isAlertOpen = false;
  isSuccessAlert = false;
  base64: any
  imageType: string = 'URL'


  //variable untuk toast
  isToastOpen: boolean = false;
  toastMessage: string = '';
  toastColor: string = 'danger';


  constructor(private products: Products, private router: Router, private cdr: ChangeDetectorRef) { }

  async captureImage() {
    try {
      const image = await Camera.getPhoto({
        quality: 50,
        resultType: CameraResultType.Base64,
        source: CameraSource.Camera,
      });
      const base64Image: string = 'data:image/png;base64,' + image.base64String;
      this.base64 = base64Image;

    } catch (error: any) {
      const statusIzin = await Camera.checkPermissions();
      if (statusIzin.camera === 'denied') {
        this.munculkanToast(
          'Akses kamera ditolak. Aktifkan izin kamera di pengaturan perangkat/browser.',
          'danger'
        );
        return;
      }
      let pesanError: string = '';
      if (error && error.message) {
        pesanError = error.message.toLowerCase();
      }
      if (pesanError.includes('cancel')) {
        this.munculkanToast('Pengambilan foto dibatalkan.', 'warning');
      } else {
        this.munculkanToast('Gagal membuka kamera. Pastikan perangkat memiliki kamera.', 'danger');
      }
    }
  }

  ngOnInit() {
    this.arr_sellPrice = this.generateNumberOptions(5000, 100000, 5000);
  }

  ionViewWillEnter() {
    this.clearAll();
  }

  addproduk() {
    if (!navigator.onLine) { //navigator ini objek bawaan browser (kyk window) yg menyimpan informasi ttg status browser (true = online, false = offline)
      this.munculkanToast('Tidak ada koneksi internet. Gagal menambah produk.', 'danger');
      return;
    }
    if (this.imageType == 'Camera') {
      this.add_url = "https://ubaya.fun/hybrid/160424033/project_uas/images/" + this.add_name + ".png"
      this.products.uploadImage(this.add_name, this.base64).subscribe(
        (response: any) => {
          if (response.result === 'success') {
            this.munculkanToast('Photo uploaded', 'success');
          }
        }
      )
    }

    this.products.tambahproduk(this.add_name, this.add_kategori, this.add_url, this.add_desc,
      this.add_buyPrice, this.add_sellPrice, this.add_stok).subscribe((response: any) => {
        if (response.result === 'success') {
          this.munculkanToast('Produk berhasil ditambahkan!', 'success');
          this.router.navigate(['/produk']);
        }
        else {
          this.munculkanToast(response.message || 'Gagal menambahkan produk ke server.', 'danger');
        }
      },
        (error: any) => {
          if (error.status === 0) {
            this.munculkanToast('Gagal terhubung ke server. Periksa koneksi internet.', 'danger');
          } else if (error.status === 404) {
            this.munculkanToast('Endpoint tambah produk tidak ditemukan (404).', 'danger');
          } else if (error.status >= 500) {
            this.munculkanToast('Terjadi kesalahan pada server (500).', 'danger');
          } else {
            this.munculkanToast('Terjadi kesalahan saat menyimpan produk.', 'danger');
          }
        }
      );
  }

  munculkanToast(pesan: string, warna: string) {
    this.toastMessage = pesan;
    this.toastColor = warna;
    this.isToastOpen = true;
    this.cdr.detectChanges();
  }

  generateNumberOptions(start: number, end: number, step: number): number[] {
    const options: number[] = [];
    for (let i = start; i <= end; i += step) {
      options.push(i);
    }
    return options;
  }

  add() {
    this.add_stok++;
    if (this.add_stok > 0) this.isStokNegatif = false;
  }

  remove() {
    this.add_stok--;
    if (this.add_stok == 0) this.isStokNegatif = true;
  }


  cekNama() {
    if (!this.add_name || this.add_name.trim() === '') {
      this.err_name = "Nama tidak boleh kosong";
    }
    else {
      this.err_name = "";
    }
  }

  cekKategori() {
    if (!this.add_kategori || this.add_kategori.trim() === '') {
      this.err_kategori = "Kategori tidak boleh kosong";
    }
    else {
      this.err_kategori = "";
    }
  }

  cekDeskripsi() {
    if (!this.add_desc || this.add_desc.trim() === '') {
      this.err_desc = "Deskripsi tidak boleh kosong";
    }
    else {
      this.err_desc = "";
    }
  }

  cekFormatUrl() {
    if (this.imageType === 'Camera') {
      if (!this.base64) {
        this.err_url = "Foto kamera wajib diambil terlebih dahulu";
      } else {
        this.err_url = "";
      }
      return;
    }
    if (!this.add_url || this.add_url.trim() === '') {
      this.err_url = "";
      return;
    }
    try {
      new URL(this.add_url);
      this.err_url = "";
    } catch (e) {
      this.err_url = "Format URL salah, harus dimulai dengan http atau https";
    }
  }

  cekHargaBeli() {
    if (this.add_buyPrice < 0) {
      this.err_hargabeli = "Harga tidak boleh Negatif";
      this.add_buyPrice = 0;
    }
    else if (this.add_buyPrice > 100000) {
      this.err_hargabeli = "Harga tidak boleh lebih dr 100rb";
      this.add_buyPrice = 100000;
    }
    else {
      this.err_hargabeli = "";
    }
  }

  cekHargaJual() {
    if (!this.add_sellPrice) {
      this.err_hargajual = "Harga jual harus dipilih";
    } else {
      this.err_hargajual = "";
    }
  }

  cekSubmit() {
    this.cekNama();
    this.cekKategori();
    this.cekDeskripsi();
    this.cekFormatUrl();
    this.cekHargaBeli();
    this.cekHargaJual();

    const adaError = this.err_name || this.err_kategori || this.err_desc || this.err_url || this.err_hargabeli || this.err_hargajual;

   if (!navigator.onLine) {
      this.isAlertOpen = false;
      this.munculkanToast('Tidak ada koneksi internet. Gagal menambah produk.', 'danger');
    } else if (adaError) {
      this.alertHeader = 'Ada ERROR';
      this.alertMessage = 'Semua bagian form WAJIB DIISI !';
      this.isSuccessAlert = false;
      this.isAlertOpen = true;
      this.cdr.detectChanges();
    } else {
      this.alertHeader = 'Menambahkan Produk';
      this.alertMessage = 'Berhasil menambahkan produk baru';
      this.isSuccessAlert = true;
      this.isAlertOpen = true;
      this.cdr.detectChanges();
    }
  }

  handleAlertDismiss() {
    this.isAlertOpen = false;
    if (this.isSuccessAlert) {
      this.addproduk();
    }
  }

  clearAll() {
    this.add_name = '';
    this.add_kategori = '';
    this.add_desc = '';
    this.add_url = '';
    this.add_buyPrice = 0;
    this.add_sellPrice = 0;
    this.add_stok = 0;

    this.err_name = '';
    this.err_kategori = '';
    this.err_desc = '';
    this.err_url = '';
    this.err_hargabeli = '';
    this.err_hargajual = '';
  }
}
