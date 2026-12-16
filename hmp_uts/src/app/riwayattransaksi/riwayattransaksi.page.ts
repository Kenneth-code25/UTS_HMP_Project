
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Transaksi } from '../transaksi';
import { AnimationController } from '@ionic/angular';
import { ChangeDetectorRef } from '@angular/core';
@Component({
  selector: 'app-riwayattransaksi',
  templateUrl: './riwayattransaksi.page.html',
  styleUrls: ['./riwayattransaksi.page.scss'],
  standalone: false,
})
export class RiwayattransaksiPage implements OnInit {
  listTransaksi: any[] = [];
  selectedTransaksi: any = null;
  isModalOpen: boolean = false;
  isLoadingDetail: boolean = false;
  detailError: string = '';

  // Status jaringan & variabel toast
  isOnline: boolean = navigator.onLine;
  isToastOpen: boolean = false;
  toastMessage: string = '';
  toastColor: string = 'warning';

  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(private transaksiService: Transaksi, private animationCtrl: AnimationController,
    private cdr: ChangeDetectorRef
  ) { }

  private onOnlineHandler = async () => {
    this.isOnline = true;
    this.cdr.detectChanges();
    await this.loadTransaksi();
    this.tampilkanToast('Koneksi kembali online. Riwayat transaksi diperbarui.', 'success');
  };

  private onOfflineHandler = () => {
    this.isOnline = false;
    this.tutupDetail();
    this.tampilkanToast('Anda sedang offline. Tidak dapat menampilkan riwayat transaksi', 'warning');
    this.cdr.detectChanges();
  };

  ngOnInit() {
  
  }

  ionViewDidEnter() { //Tepat setelah animasi transisi halaman selesai dan halaman tersebut aktif tampil di depan layar.
    window.addEventListener('online', this.onOnlineHandler);
    window.addEventListener('offline', this.onOfflineHandler);
  }

  ionViewWillLeave() { //Tepat sebelum halaman mulai ditinggalkan (saat klik menu samping atau tombol back untuk pindah ke halaman lain, seperti Keranjang atau Home)
    window.removeEventListener('online', this.onOnlineHandler);
    window.removeEventListener('offline', this.onOfflineHandler);
    this.isToastOpen = false;
    this.cdr.detectChanges();
  }


  ionViewWillEnter() {
    this.isOnline = navigator.onLine;
    this.cdr.detectChanges();

    if (this.isOnline) {
      this.loadTransaksi()
    }
  }

  tampilkanToast(pesan: string, warna: string) {
    this.toastMessage = pesan;
    this.toastColor = warna;
    this.isToastOpen = true;
    this.cdr.detectChanges();
  }

 loadTransaksi() {
  this.isLoading = true;
  this.cdr.detectChanges();
   this.transaksiService.getAllTransaksi().subscribe({
      next: (data: any) => {
        console.log('Data API:', data);

        this.listTransaksi = Array.isArray(data) ? data : [];
        this.isLoading = false;
        this.cdr.detectChanges();
        console.log('Jumlah transaksi:', this.listTransaksi.length);
      },
      error: (error: any) => {
        this.isLoading = false;
        console.error('Gagal mengambil transaksi:', error);
        this.cdr.detectChanges();
      }
    });
  }

  get totalAkumulasiTransaksi(): number {
    return this.listTransaksi.reduce((acc, t) => acc + (Number(t.totalNominal) || 0), 0);
  }

  get totalBarangTerjual(): number {
    return this.listTransaksi.reduce((acc, t) => acc + (Number(t.totalItem) || 0), 0);
  }

  bukaDetail(trx: any) {
    if (!navigator.onLine) {
      this.tampilkanToast('Anda sedang offline. Detail transaksi tidak dapat dimuat.', 'warning');
      return;
    }
    this.selectedTransaksi = null;
    this.isModalOpen = true;
    this.isLoadingDetail = true;
    this.detailError = ''
    this.transaksiService.transactionDetail(trx.id).subscribe(
      (data: any) => {
        this.isLoadingDetail = false;

        if (data.result === 'error') {
          this.detailError = data.message;
          return;
        }
        this.selectedTransaksi = data;
        this.cdr.detectChanges();
      },
      (error: any) => {
        this.isLoadingDetail = false;
        this.detailError = 'Gagal mengambil detail transaksi dari server.';
        console.error(error);
      }
    );
  }

  tutupDetail() {
    this.isModalOpen = false;
    this.selectedTransaksi = null;
    this.isLoadingDetail = false;
    this.detailError = '';
  }

  formatRupiah(nilai: number): string {
    return 'Rp' + (nilai || 0).toLocaleString('id-ID');
  }

  formatTanggal(tgl: any): string {
    const d = new Date(tgl);
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  enterAnimation = (baseEl: HTMLElement) => {
    const root = baseEl.shadowRoot;
    const backdropElement = root?.querySelector('ion-backdrop');
    const wrapperElement = root?.querySelector('.modal-wrapper');

    const backdropAnimation = this.animationCtrl
      .create()
      .addElement(backdropElement || baseEl)
      .fromTo('opacity', '0.01', 'var(--backdrop-opacity)');

    const wrapperAnimation = this.animationCtrl.create();
    if (wrapperElement) {
      wrapperAnimation.addElement(wrapperElement).keyframes([
        { offset: 0, opacity: '0', transform: 'scale(0)' },
        { offset: 1, opacity: '0.99', transform: 'scale(1)' },
      ]);
    }

    return this.animationCtrl
      .create()
      .addElement(baseEl)
      .easing('ease-out')
      .duration(500)
      .addAnimation([backdropAnimation, wrapperAnimation]);
  };

  leaveAnimation = (baseEl: HTMLElement) => {
    return this.enterAnimation(baseEl).direction('reverse');
  };
}

