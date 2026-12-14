import { Component } from '@angular/core';
import * as L from 'leaflet';

interface Cabang {
  nama: string;
  alamat: string;
  jam: string;
  lat: number;
  lon: number;
}

@Component({
  selector: 'app-cabang',
  templateUrl: './cabang.page.html',
  styleUrls: ['./cabang.page.scss'],
  standalone: false,
})
export class CabangPage {
  map: any;

  daftarCabang: Cabang[] = [
    { nama: 'Toko Makmur Jaya - Cabang 1', alamat: 'Jl. Raya Darmo No. 10, Surabaya',
      jam: '08.00 - 21.00', lat: -7.2905, lon: 112.7390 },
    { nama: 'Toko Makmur Jaya - Cabang 2', alamat: 'Jl. Rungkut Mapan Tengah, Surabaya',
      jam: '08.00 - 20.00', lat: -7.3350, lon: 112.7780 },
  ];

  ionViewDidEnter() {
    if (!this.map) {
      this.initializeMap();
    }
    setTimeout(() => this.map.invalidateSize(), 300);
  }

  initializeMap() {
    this.map = L.map('map').setView([this.daftarCabang[0].lat, this.daftarCabang[0].lon], 12);

    const googleStreets = L.tileLayer(
      'http://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
      { maxZoom: 20, subdomains: ['mt0', 'mt1', 'mt2', 'mt3'] }
    );
    googleStreets.addTo(this.map);

    const markerIcon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
    });

    for (const c of this.daftarCabang) {
      L.marker([c.lat, c.lon], { icon: markerIcon })
        .addTo(this.map)
        .bindPopup(`<b>${c.nama}</b><br>${c.alamat}<br>Jam: ${c.jam}`);
    }
  }
}