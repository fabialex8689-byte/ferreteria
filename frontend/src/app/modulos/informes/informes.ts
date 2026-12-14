import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Informes as InformesService } from '../../servicios/informes';

@Component({
  selector: 'app-informes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './informes.html',
  styleUrl: './informes.css'
})
export class Informes implements OnInit {
  todasVentas: any[] = [];
  todasCompras: any[] = [];

  ventasFiltradas: any[] = [];
  comprasFiltradas: any[] = [];
  productosMasVendidos: any[] = [];

  fechaInicio: string = '';
  fechaFin: string = '';
  vistaActiva: 'ventas' | 'compras' | 'top' = 'ventas';

  resumen = {
    totalVentas: 0,
    subtotalVentas: 0,
    ivaVentas: 0,
    inversionCompras: 0,
    gananciaNeta: 0
  };

  constructor(private sinformes: InformesService) { }

  ngOnInit(): void {
    this.establecerMesActual();
    this.cargarDatos();
  }

  establecerMesActual(): void {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');

    this.fechaInicio = `${anio}-${mes}-01`;
    this.fechaFin = `${anio}-${mes}-${dia}`;
  }

  cargarDatos(): void {
    this.sinformes.consultaVentas().subscribe((res: any) => {
      this.todasVentas = res || [];
      this.aplicarFiltros();
    });

    this.sinformes.consultaCompras().subscribe((res: any) => {
      this.todasCompras = res || [];
      this.aplicarFiltros();
    });
  }

  aplicarFiltros(): void {
    // 1. Filtrar Ventas por lapso (usa 'fecha')
    this.ventasFiltradas = this.todasVentas.filter(v => {
      const f = (v.fecha || '').split(' ')[0];
      return (!this.fechaInicio || f >= this.fechaInicio) && (!this.fechaFin || f <= this.fechaFin);
    });

    // 2. Filtrar Compras por lapso (usa 'fecha_registro')
    this.comprasFiltradas = this.todasCompras.filter(c => {
      const f = (c.fecha_registro || '').split(' ')[0];
      return (!this.fechaInicio || f >= this.fechaInicio) && (!this.fechaFin || f <= this.fechaFin);
    });

    this.calcularIndicadores();
    this.calcularTopProductos();
  }

  limpiarFiltros(): void {
    this.fechaInicio = '';
    this.fechaFin = '';
    this.aplicarFiltros();
  }

  private calcularIndicadores(): void {
    this.resumen.totalVentas = this.ventasFiltradas.reduce((acc, v) => acc + Number(v.total || 0), 0);
    this.resumen.subtotalVentas = this.ventasFiltradas.reduce((acc, v) => acc + Number(v.subtotal || 0), 0);
    this.resumen.ivaVentas = this.ventasFiltradas.reduce((acc, v) => acc + Number(v.iva || 0), 0);
    this.resumen.inversionCompras = this.comprasFiltradas.reduce((acc, c) => acc + Number(c.total || 0), 0);

    // Ganancia = Subtotal vendido (sin IVA) menos (precio_compra * cantidad)
    let costoVendido = 0;
    for (const v of this.ventasFiltradas) {
      costoVendido += Number(v.precio_compra || 0) * Number(v.cantidad || 0);
    }
    this.resumen.gananciaNeta = this.resumen.subtotalVentas - costoVendido;
  }

  private calcularTopProductos(): void {
    const mapa = new Map<number, any>();

    for (const v of this.ventasFiltradas) {
      const id = Number(v.id_producto);
      const actual = mapa.get(id) || {
        id_producto: id,
        nombre: v.producto || `Producto #${id}`,
        unidades: 0,
        ingresos: 0
      };
      actual.unidades += Number(v.cantidad || 0);
      actual.ingresos += Number(v.total || 0);
      mapa.set(id, actual);
    }

    this.productosMasVendidos = Array.from(mapa.values())
      .sort((a, b) => b.unidades - a.unidades);
  }

  exportarExcel(): void {
    let csv = '';
    let nombreArchivo = `informe_${this.vistaActiva}.csv`;

    if (this.vistaActiva === 'ventas') {
      csv = 'ID Venta;Fecha;Producto;Cliente;Vendedor;Cantidad;Subtotal;IVA;Total\n';
      this.ventasFiltradas.forEach(v => {
        csv += `${v.id_venta};${v.fecha};${v.producto};${v.clientes};${v.usuario};${v.cantidad};${v.subtotal};${v.iva};${v.total}\n`;
      });
    } else if (this.vistaActiva === 'compras') {
      csv = 'ID Compra;Fecha;Detalle;Producto;Proveedor;Cantidad;Subtotal;IVA;Inversion Total\n';
      this.comprasFiltradas.forEach(c => {
        csv += `${c.id_compra};${c.fecha_registro};${c.detalle_compra};${c.producto};${c.proveedor};${c.cantidad};${c.subtotal};${c.iva};${c.total}\n`;
      });
    } else {
      csv = 'Puesto;Codigo;Producto;Unidades Vendidas;Total Recaudado\n';
      this.productosMasVendidos.forEach((p, idx) => {
        csv += `${idx + 1};${p.id_producto};${p.nombre};${p.unidades};${p.ingresos}\n`;
      });
    }

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombreArchivo;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  imprimirInforme(): void {
    window.print();
  }
}

