import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-setting',
  templateUrl: './setting.page.html',
  styleUrls: ['./setting.page.scss'],
  standalone: false,
})
export class SettingPage implements OnInit {
isDarkModeEnabled: boolean = false;
selectedTheme: string = 'default';
  constructor() { }

  ngOnInit() {
    const savedDark = localStorage.getItem('darkMode') === 'true';
    this.isDarkModeEnabled = savedDark;
    document.body.classList.toggle('dark', savedDark);
  }
toggleDarkMode(event: any) {
    const isChecked = event.detail.checked;
    this.isDarkModeEnabled = isChecked;
    document.body.classList.toggle('dark', isChecked);
    localStorage.setItem('darkMode', isChecked.toString());
  }
}
