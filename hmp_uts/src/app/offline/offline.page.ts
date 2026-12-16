
import { Component } from '@angular/core';

@Component({
  selector: 'app-offline',
  templateUrl: './offline.page.html',
  styleUrls: ['./offline.page.scss'],
  standalone: false,
})
export class OfflinePage {

  cobaLagi() {
    window.location.reload();
  }

}
