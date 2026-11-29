import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Ventas as VentasService } from '../../servicios/ventas';
import { Inventario as InventarioService } from '../../servicios/inventario';
import { Clientes as ClientesService } from '../../servicios/clientes';
import { Usuario as UsuarioService } from '../../servicios/usuario';
import { Ciudad as CiudadService } from '../../servicios/ciudad';

@Component({
  selector: 'app-ventas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ventas.html',
  styleUrl: './ventas.css'
})
export class Ventas implements OnInit {
  // Soluciona los errores de variables inexistentes en la tabla de ventas
  listaVentas: any[] = [];
  listaProductos: any[] = [];
  listaClientes: any[] = [];
  listaUsuarios: any[] = [];
  listaCiudades: any[] = [];

  esEditando: boolean = false;
  guardando: boolean = false;
  mostrarModalCliente: boolean = false;

  ventaForm: any = {
    id_venta: null,
    id_producto: '',
    id_cliente: '',
    id_usuario: '',
    cantidad: 1,
    precio: 0,
    subtotal: 0,
    iva: 0,
    total: 0,
    fecha: ''
  };

  nuevoCliente: any = {
    cedula: '',
    nombre: '',
    telefono: '',
    correo: '',
    direccion: '',
    id_ciudad: ''
  };

  constructor(
    private sventas: VentasService,
    private sinventario: InventarioService,
    private sclientes: ClientesService,
    private susuario: UsuarioService,
    private sciudad: CiudadService
  ) {}

  ngOnInit(): void {
    // Aquí se carga inicial de datos
    this.listarVentas();
    this.cargarProductos();
    this.cargarClientes();
    this.cargarUsuarios();
    this.cargarCiudades();
  }

  listarVentas(): void {
    this.sventas.consulta().subscribe((res: any) => {
      this.listaVentas = res;
    });
  }

  cargarProductos(): void {
    this.sinventario.consulta().subscribe((res: any) => {
      this.listaProductos = res;
    });
  }

  cargarClientes(): void {
    this.sclientes.consulta().subscribe((res: any) => {
      this.listaClientes = res;
    });
  }

  cargarUsuarios(): void {
    this.susuario.consulta().subscribe((res: any) => {
      this.listaUsuarios = res;
    });
  }

  cargarCiudades(): void {
    this.sciudad.consulta().subscribe((res: any) => {
      this.listaCiudades = res;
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
    const prod = this.listaProductos.find(p => p.id_producto == this.ventaForm.id_producto);
    if (prod) {
      this.ventaForm.precio = Number(prod.precio_venta);
      this.calcularVentas();
    }
  }
  
  calcularVentas() {
    const cantidad = Number(this.ventaForm.cantidad) || 0;
    const precioUnitario = Number(this.ventaForm.precio) || 0;

    this.ventaForm.subtotal = cantidad * precioUnitario;
    this.ventaForm.iva = this.ventaForm.subtotal * 0.19;
    this.ventaForm.total = this.ventaForm.subtotal + this.ventaForm.iva;
  }

  guardarVenta(): void {
    if (this.guardando) return;

    if (!this.ventaForm.id_producto || !this.ventaForm.id_cliente || !this.ventaForm.id_usuario || this.ventaForm.cantidad <= 0) {
      alert('Por favor selecione el producto, cliente, vendedor y una cantidad valida.');
      return;
    }
    this.guardando = true;
    this.ventaForm.fecha = this.obtenerFechaLocal();

    if (this.esEditando) {
      this.sventas.editar(this.ventaForm.id_venta, this.ventaForm).subscribe({
        next: (res: any) => {
          this.guardando = false;
          if (res.resultado === 'OK') {
            alert(res.mensaje);
            this.cancelarEdicion();
            this.listarVentas();
          } else {
            alert(res.mensaje);
          }
        },
        error: () => { this.guardando = false; }
      });
    } else {
      this.sventas.insertar(this.ventaForm).subscribe({
        next: (res: any) => {
          this.guardando = false;
          if (res.resultado === 'OK') {
            alert(res.mensaje);
            this.cancelarEdicion();
            this.listarVentas();
            this.cargarProductos();
          } else {
            alert(res.mensaje);
          }
        },
        error: () => { this.guardando = false; }
      });
    }
  }

  guardarNuevoCliente(): void {
    if (!this.nuevoCliente.nombre.trim() || !this.nuevoCliente.id_ciudad) {
      alert('Por favor ingrese al menos el nombre del cliente y la ciudad');
      return;
    }
    this.sclientes.insertar(this.nuevoCliente).subscribe((res: any) => {
      if (res.resultado === 'OK') {
        alert('Cliente registrado correctamente,');
        this.mostrarModalCliente = false;

        this.sclientes.consulta().subscribe((lista: any) => {
          this.listaClientes = lista;
          const creado = lista.find((c: any) => c.nombre === this.nuevoCliente.nombre);
          if (creado) {
            this.ventaForm.id_cliente = creado.id_cliente;
          }
          this.nuevoCliente = {
            cedula: '',
            nombre: '',
            telefono: '',
            correo: '',
            direccion: '',
            id_ciudad: ''
          };
        });
      }
    });
  }

  // Soluciona: Property 'seleccionarVenta' does not exist
  seleccionarVenta(vta: any): void {
    this.esEditando = true;
    this.ventaForm = {
      id_venta: vta.id_venta,
      id_producto: vta.id_producto,
      id_cliente: vta.id_cliente,
      id_usuario: vta.id_usuario,
      cantidad: Number(vta.cantidad),
      precio: Number(vta.precio),
      subtotal: Number(vta.subtotal),
      iva: Number(vta.iva),
      total: Number(vta.total),
      fecha: Number(vta.fecha)
    };
    this.calcularVentas();
  }

  // Soluciona: Property 'borrar' does not exist
  borrar(id: number): void {
    if (confirm('¿Deseas eliminar este registro de venta?')) {
      this.sventas.eliminar(id).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.listarVentas();
          this.cargarProductos();
        }
      });
    }
  }

  cancelarEdicion(): void {
    this.esEditando = false;
    this.ventaForm = { id_venta: null, id_producto: '', id_cliente: '', id_usuario: '', cantidad: 1, precio: 0, subtotal: 0, iva: 0, total: 0, fecha: '' };
  }
}

