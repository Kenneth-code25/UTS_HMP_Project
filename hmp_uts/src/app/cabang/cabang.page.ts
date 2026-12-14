import { Component } from '@angular/core';
import * as L from 'leaflet';

@Component({
  selector: 'app-cabang',
  templateUrl: './cabang.page.html',
  styleUrls: ['./cabang.page.scss'],
  standalone: false,
})
export class CabangPage {
  map: any;

  ionViewDidEnter() {
    if (!this.map) {
      this.initializeMap();
    }
    setTimeout(() => this.map.invalidateSize(), 300);
  }

  initializeMap() {
    this.map = L.map('map').setView([-7.2905, 112.7390], 12);

    const googleStreets = L.tileLayer(
      'http://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
      { maxZoom: 20, subdomains: ['mt0', 'mt1', 'mt2', 'mt3'] }
    );
    googleStreets.addTo(this.map);
  }
}