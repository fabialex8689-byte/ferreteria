import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; // <-- Soluciona ngClass y currency
import { FormsModule } from '@angular/forms';
import { Inventario as InventarioService } from '../../servicios/inventario';
import { Marca as MarcaService } from '../../servicios/marca';

@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventario.html',
  styleUrl: './inventario.css'
})
export class Inventario implements OnInit {
  // Soluciona: Property 'listaProductos' does not exist
  listaProductos: any[] = [];
  listaMarcas: any[] = [];
  esEditando: boolean = false;

  productoForm: any = {
    id_producto: null,
    nombre: '',
    stock: 0,
    precioCompra: 0,
    precio_venta: 0,
    id_marca: '',
    id_usuario: 1
  };

  constructor(
    private sinventario: InventarioService,
    private smarca: MarcaService
  ){}

  ngOnInit(): void {
    // Aquí carga a API de PHP
    this.listarProductos();
    this.cargarMarcas();
  }

  listarProductos(): void {
    this.sinventario.consulta().subscribe((res: any) => {
      this.listaProductos = res;
    });
  }

  cargarMarcas(): void {
    this.smarca.consulta().subscribe((res: any) => {
      this.listaMarcas = res;
    });
  }

  guardarProducto(): void {
    if (!this.productoForm.nombre.trim() || !this.productoForm.id_marca) {
      alert('Por favor ingrese el nombre del producto y seleccione una marca');
      return;
    }

    if (this.esEditando) {
      this.sinventario.editar(this.productoForm.id_producto, this.productoForm).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.cancelarEdicion();
          this.listarProductos();
        }
      });
    } else {
      this.sinventario.insertar(this.productoForm).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.cancelarEdicion();
          this.listarProductos();
        }
      });
    }
  }

  seleccionarProducto(prod: any): void {
    this.esEditando = true;
    this.productoForm = {
      id_producto: prod.id_producto,
      nombre: prod.nombre,
      stock: Number(prod.stock),
      precio_compra: Number(prod.precio_compra),
      precio_venta: Number(prod.precio_venta),
      id_marca: prod.id_marca,
      id_usuario: prod.id_usuario || 1
    };
  }

  // Soluciona: Property 'borrar' does not exist
  borrar(id: number): void {
    if (confirm('¿Seguro que deseas eliminar este producto?')) {
      this.sinventario.eliminar(id).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.listarProductos();
        }
      });
    }
  }

  cancelarEdicion(): void {
    this.esEditando = false;
    this.productoForm = {
      id_producto: null,
      nombre: '',
      stock: '',
      precio_compra: 0,
      precio_venta: 0,
      id_marca: '',
      id_usuario: 1
    }
  };
}
