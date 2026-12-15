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

  ngOnInit() {
    const savedDark = localStorage.getItem('darkMode') === 'true';
    document.body.classList.toggle('dark', savedDark);
  }

  login() {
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
}
