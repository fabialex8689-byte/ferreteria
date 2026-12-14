import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root',
})
    
export class Informes {

    url = "http://localhost/proyectos/ferreteria/backend/controladores/informes.php";

    constructor(private http: HttpClient) { };
    
    consultaVentas() {
        return this.http.get(`${this.url}?control=ventas`);
    }

    consultaCompras() {
        return this.http.get(`${this.url}?control=compras`);
    }

    consultaMasVendidos() {
        return this.http.get(`${this.url}?control=mas_vendidos`);
    }

}
