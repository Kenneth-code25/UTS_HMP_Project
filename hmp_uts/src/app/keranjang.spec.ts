import { TestBed } from '@angular/core/testing';
import { Keranjang } from './keranjang';

describe('Keranjang', () => {
  let service: Keranjang;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(Keranjang);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('restores cart items after the service is recreated', () => {
    service.tambahKeKeranjang({ id: 1, name: 'Burger', kategori: 'Makanan', url: '', hargajual: 10 }, 2);

    const restoredService = new Keranjang();

    expect(restoredService.getKeranjang()[0]).toMatchObject({
      nama: 'Burger',
      jumlah: 2,
      totalHarga: 20
    });
  });

  it('restores an unpaid checkout after the service is recreated', () => {
    const checkoutItems = [{ nama: 'Burger', jumlah: 2, hargaSatuan: 10 }];
    service.simpanCheckout(checkoutItems);

    const restoredService = new Keranjang();

    expect(restoredService.pendingCheckoutItems).toEqual(checkoutItems);
    restoredService.hapusCheckout();
    expect(localStorage.getItem('pendingCheckoutItems')).toBeNull();
  });
});
