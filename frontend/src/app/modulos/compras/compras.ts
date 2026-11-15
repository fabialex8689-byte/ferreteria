import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Inventario as InventarioService } from '../../servicios/inventario';
import { Proveedor as ProveedorService } from '../../servicios/proveedor';
import { Compras as ComprasService } from '../../servicios/compras';
import { Ciudad as CiudadService } from '../../servicios/ciudad';

@Component({
  selector: 'app-compras',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './compras.html',
  styleUrl: './compras.css'
})
export class Compras implements OnInit {  
  listaProductos: any[] = [];
  listaProveedores: any[] = [];
  listaCompras: any[] = [];
  listaCiudades: any[] = [];

  esEditando: boolean = false;
  mostrarModalProveedor: boolean = false;
  

  compraForm: any = {
    id_compra: null,
    detalle_compra: '',
    id_producto: '',
    id_proveedor: '',
    id_usuario: 1,
    cantidad: 1,
    precio_compra: 0,
    subtotal: 0,
    iva: 0,
    total: 0,
    fecha_registro: ''
  };

  nuevoProveedor: any = {
    razon_social: '',
    contacto: '',
    correo: '',
    direccion: '',
    id_ciudad: ''
  };

  constructor(
    private sinventario: InventarioService,
    private sproveedor: ProveedorService,
    private scompras: ComprasService,
    private sciudad: CiudadService
  ) { }

  ngOnInit(): void {
    this.cargarProductos();
    this.cargarProveedores();
    this.cargarCiudades();
    this.listarCompras();
  }

  cargarProductos(): void {
    this.sinventario.consulta().subscribe((res: any) => {
      this.listaProductos = res;
    });
  }

  cargarProveedores(): void {
    this.sproveedor.consulta().subscribe((res: any) => {
      this.listaProveedores = res;
    });
  }

  cargarCiudades(): void {
    this.sciudad.consulta().subscribe((res: any) => {
      this.listaCiudades = res;
    })
  }
  
  listarCompras(): void {
    this.scompras.consulta().subscribe((res: any) => {
      this.listaCompras = res;
    });
  }

  obtenerFechaLocal(): string {
    const f = new Date();
    const anio = f.getFullYear();
    const mes = String(f.getMonth() + 1).padStart(2, '0');
    const dia = String(f.getDate()).padStart(2, '0');
    const hora = String(f.getHours()).padStart(2, '0');
    const min = String(f.getMinutes()).padStart(2, '0');
    const seg = String(f.getSeconds()).padStart(2, '0');
    return `${anio}-${mes}-${dia} ${hora}:${min}:${seg}`;
    
  }

  alSeleccionarProducto(): void {
    const prod = this.listaProductos.find(p => p.id_producto == this.compraForm.id_producto);
    if (prod) {
      this.compraForm.precio_compra = Number(prod.precio_compra);
      this.compraForm.detalle_compra = 'Compra de ' + prod.nombre;
      this.calcularValores();
    }
  }

  calcularValores(): void {
    const cantidad = Number(this.compraForm.cantidad) || 0;
    const precio = Number(this.compraForm.precio_compra) || 0;
    this.compraForm.subtotal = cantidad * precio;
    this.compraForm.iva = this.compraForm.subtotal * 0.19;
    this.compraForm.total = this.compraForm.subtotal + this.compraForm.iva;
  }

  guardando: boolean = false;

  guardarCompra(): void {
    if (this.guardando) return;

    if (!this.compraForm.id_producto || !this.compraForm.id_proveedor || this.compraForm.cantidad <= 0) {
      alert('Por favor seleccione producto, proveedor y una cantidad válida.');
      return;
    }

    this.guardando = true;
    this.compraForm.fecha_registro = this.obtenerFechaLocal();
    
    if (this.esEditando) {
      this.scompras.editar(this.compraForm.id_compra, this.compraForm).subscribe({
        next: (res: any) => {
          this.guardando = false;
   
          if (res.resultado === 'OK') {
            alert(res.mensaje);
            this.cancelarEdicion();
            this.listarCompras();
          }
        },
        error: () => { this.guardando = false; }
      });
    } else {
      this.scompras.insertar(this.compraForm).subscribe({
        next: (res: any) => {
          this.guardando = false;
          if (res.resultado === 'OK') {
            alert(res.mensaje);
            this.cancelarEdicion();
            this.listarCompras();
            this.cargarProductos();
          }
        },
        error: () => { this.guardando = false; }
      });
    }
  }

  guardarNuevoProveedor(): void {
    if (!this.nuevoProveedor.razon_social || !this.nuevoProveedor.id_ciudad) {
      alert('Por favor ingrese al menos la razon social y la ciudad.');
      return;
    }
  
    this.sproveedor.insertar(this.nuevoProveedor).subscribe((res: any) => {
      if (res.resultado === 'OK') {
        alert('Proveedor registrado correctamente.');
        this.mostrarModalProveedor = false;

        this.sproveedor.consulta().subscribe((lista: any) => {
          this.listaProveedores = lista;
          const creado = lista.find((p: any) => p.razon_social === this.nuevoProveedor.razon_social);
          if (creado) {
            this.compraForm.id_proveedor = creado.id_proveedor;
          }
          this.nuevoProveedor = {
            razon_social: '',
            contacto: '',
            correo: '',
            direccion: '',
            id_ciudad: ''
          };
        });
      }
    });
  }
  
  seleccionarCompra(item: any): void {
    this.esEditando = true;
    this.compraForm = {
      id_compra: item.id_compra,
      detalle_compra: item.detalle_compra,
      id_producto: item.id_producto,
      id_proveedor: item.id_proveedor,
      id_usuario: item.id_usuario,
      cantidad: Number(item.cantidad),
      precio_compra: Number(item.subtotal) / Number(item.cantidad),
      subtotal: Number(item.subtotal),
      iva: Number(item.iva),
      total: Number(item.total),
      fecha_registro: item.fecha_registro
    };
    this.calcularValores();
  }

  eliminarCompra(id: number): void {
    if (confirm('¿Está seguro de eliminar esta compra?')) {
      this.scompras.eliminar(id).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.listarCompras();
        }
      });
    }
  }

  cancelarEdicion(): void {
    this.esEditando = false;
    this.compraForm = {
      id_compra: null,
      detalle_compra: '',
      id_producto: '',
      id_proveedor: '',
      id_usuario: 1,
      cantidad: 1,
      precio_compra: 0,
      subtotal: 0,
      iva: 0,
      total: 0,
      fecha_registro: ''
    };
  }
}
