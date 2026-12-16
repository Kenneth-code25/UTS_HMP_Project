import { Service } from '@angular/core';
import Dexie from 'dexie';


export interface MyProduct {
    id: number;
    name: string;
    url: string;
    description: string;
    hargabeli: number;
    hargajual: number;
    kategori: string;
    stok: number;
}
@Service()

export class Dexieservice extends Dexie {
    dexieProduct: Dexie.Table<MyProduct, number>; //number karena id pake number

    constructor() {
        super('DatabaseProduct');
        this.version(2).stores({
            dexieProduct: 'id, name', //id itu dibuat primary key, name itu secondary index untuk filter pake .where() atau .orderBy()
            dexieTransaction: 'id, tanggal',
        });
        this.dexieProduct = this.table('dexieProduct');
    }
    //METHOD PRODUK
    async addItem(id: number,
        name: string,
        url: string,
        description: string,
        hargabeli: number,
        hargajual: number,
        kategori: string,
        stok: number): Promise<void> {
        await this.dexieProduct.put({ id, name, url, description, hargabeli, hargajual, kategori, stok })
    }

    async removeItem(itemId: number): Promise<void> {
        await this.dexieProduct.delete(itemId);
    }

    async getAllItems(): Promise<any[]> { //method untuk menampilkan semua produk
        return this.dexieProduct.toArray();
    }

    async getItemById(itemId: number): Promise<any> {
        return await this.dexieProduct.get(itemId)
    }
}
