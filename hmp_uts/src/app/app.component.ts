import { ChangeDetectorRef, Component } from '@angular/core';
import { Products } from './products';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  constructor(private products: Products, private cdr: ChangeDetectorRef, private router: Router) {
    this.username = localStorage.getItem("app_username") ?? ''
    this.fullname = localStorage.getItem("app_fullname") ?? ''
    defineCustomElements(window);
  }
  username: string = "";
  password: string = "";
  fullname: string = "";
  isOnline: boolean = navigator.onLine;

  // Deklarasi variabel toast
  isToastOpen: boolean = false;
  toastMessage: string = '';
  toastColor: string = 'danger';

   private onOnlineHandler = async () => {
    this.isOnline = true;
    this.cdr.detectChanges();
    this.tampilkanToast('Koneksi kembali online', 'success');
  };

  private onOfflineHandler = () => {
    this.isOnline = false;
    this.tampilkanToast('Anda sedang offline', 'warning');
    this.cdr.detectChanges();
  };

  ngOnInit() {
    const savedDark = localStorage.getItem('darkMode') === 'true';
    document.body.classList.toggle('dark', savedDark);
<<<<<<< HEAD

    this.isOnline = navigator.onLine;
    window.addEventListener('online', this.onOnlineHandler);
    window.addEventListener('offline', this.onOfflineHandler);
  }

   ngOnDestroy() {
    window.removeEventListener('online', this.onOnlineHandler);
    window.removeEventListener('offline', this.onOfflineHandler);
=======
      if (!navigator.onLine) {
    this.router.navigateByUrl('/offline', { replaceUrl: true });
      }
>>>>>>> dfa7602f511079144ba39418ef45753091ee1e69
  }

  login() {
    if (!navigator.onLine) {
      this.tampilkanToast('Anda sedang offline. Gagal untuk login ke aplikasi', 'warning');
      return;
    }
    this.products.login(this.username, this.password).subscribe(
      (response: any) => {
        if (response.result === 'success') {
          alert("success")
          this.fullname = response.fullname
          localStorage.setItem("app_username", this.username)
          localStorage.setItem("app_fullname", this.fullname)
          this.router.navigate(['/dashboard']);
          this.cdr.markForCheck();
        }
        else {
          alert(response.message)
        }
      });
  }

  logout() {
    this.username = ""
    this.fullname = ""
    this.password = ""
    localStorage.removeItem("app_username")
    localStorage.removeItem("app_fullname")
    this.router.navigate(['/'], { replaceUrl: true }); //dikasi replace url agar parameter dashboard nya ttp hilang saat di back
  }

   tampilkanToast(pesan: string, warna: string) {
    this.toastMessage = pesan;
    this.toastColor = warna;
    this.isToastOpen = true;
    this.cdr.detectChanges();
  }
}
