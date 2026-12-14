import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Ventas as VentasService } from '../../servicios/ventas';
import { Inventario as InventarioService } from '../../servicios/inventario';
import { Clientes as ClientesService } from '../../servicios/clientes';
import { Usuario as UsuarioService } from '../../servicios/usuario';

@Component({
  selector: 'app-ventas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ventas.html',
  styleUrl: './ventas.css'
})
export class Ventas implements OnInit {
  // Listas principales
  listaVentas: any[] = [];
  listaProductos: any[] = [];
  listaClientes: any[] = [];
  listaUsuarios: any[] = [];
  totalCajaHoy: number = 0;
  busquedaCliente: string = '';
  clientesFiltrados: any[] = [];


  //buscador y carrito
  busquedaProducto: string = '';
  productosFiltrados: any[] = [];
  carrito: any[] = [];
  totalesCarrito = { subtotal: 0, iva: 0, total: 0 };
  
  //Estados y buscador
  esEditando: boolean = false;
  guardando: boolean = false;
  ventaForm: any = this.resetVentaForm();
 
  constructor(
    private sventas: VentasService,
    private sinventario: InventarioService,
    private sclientes: ClientesService,
    private susuario: UsuarioService,

  ) {}

  ngOnInit(): void {
    // Aquí se carga inicial de datos
    this.cargarDatosIniciales();
  }

  cargarDatosIniciales(): void {
    this.sventas.consulta().subscribe((res: any) => {
      this.listaVentas = res;
      this.calcularTotalHoy();
    });
    
    this.sinventario.consulta().subscribe((res: any) => this.listaProductos = res);
    this.sclientes.consulta().subscribe((res: any) => this.listaClientes = res);
    this.susuario.consulta().subscribe((res: any) => this.listaUsuarios = res);
  
  }

  calcularTotalHoy(): void {
    const hoy = this.obtenerFechaLocal().split(' ')[0];
    this.totalCajaHoy = this.listaVentas
      .filter(v => v.fecha && v.fecha.startsWith(hoy))
      .reduce((acc, v) => acc + Number(v.total), 0);
  }
  // Buscador sencillo//
  filtrarClientes(): void {
    const texto = this.busquedaCliente.trim().toLowerCase();

    if (texto === '') {
      this.clientesFiltrados = [... this.listaClientes];
      this.ventaForm.id_cliente = '';
      return;
    }

    this.clientesFiltrados = this.listaClientes.filter(c =>
      (c.cedula && String(c.cedula).toLowerCase().includes(texto)) ||
      c.nombre.toLowerCase().includes(texto)
    );
  }

  seleccionarCliente(cli: any): void {
    this.ventaForm.id_cliente = cli.id_cliente;
    this.busquedaCliente = cli.cedula ? `${cli.cedula} - ${cli.nombre}` : cli.nombre;
    this.clientesFiltrados = [];
  }

  limpiarCliente(): void {
    this.busquedaCliente = '';
    this.ventaForm.id_cliente = '';
    this.clientesFiltrados = [];
  }

  filtrarProductos(): void {
    const texto = this.busquedaProducto.trim().toLowerCase();

    if (texto === '') {
      this.productosFiltrados = [];
      return;
    }

    this.productosFiltrados = this.listaProductos.filter(p =>
      p.id_producto == texto || p.nombre.toLowerCase().includes(texto)
    );
  }

  seleccionarProducto(prod: any): void {
    this.ventaForm.id_producto = prod.id_producto;
    this.ventaForm.precio = Number(prod.precio_venta);
    this.busquedaProducto = `#${prod.id_producto} - ${prod.nombre}`;
    this.productosFiltrados = [];
    this.calcularVentas();
       
  }

  calcularVentas(): void {
    const cant = Number(this.ventaForm.cantidad) || 0;
    const precio = Number(this.ventaForm.precio) || 0;
    this.ventaForm.subtotal = cant * precio;
    this.ventaForm.iva = this.ventaForm.subtotal * 0.19;
    this.ventaForm.total = this.ventaForm.subtotal + this.ventaForm.iva;
  }

  calcularTotalesCarrito(): void {
    this.totalesCarrito.subtotal = this.carrito.reduce((acc, item) => acc + item.subtotal, 0);
    this.totalesCarrito.iva = this.carrito.reduce((acc, item) => acc + item.iva, 0);
    this.totalesCarrito.total = this.carrito.reduce((acc, item) => acc + item.total, 0);
  }

  agregarAlCarrito(): void {
    if(!this.ventaForm.id_producto || !this.ventaForm.id_cliente || !this.ventaForm.id_usuario || this.ventaForm.cantidad <= 0) {
      alert('Seleccione cliente, vendedor, un producto valido y cantidad mayor a 0.');
      return;
    }
    
    const prod = this.listaProductos.find(p => p.id_producto == this.ventaForm.id_producto);
    const existente = this.carrito.find(item => item.id_producto == this.ventaForm.id_producto);

    if (existente) {
      existente.cantidad += Number(this.ventaForm.cantidad);
      existente.subtotal = existente.cantidad * existente.precio;
      existente.iva = existente.subtotal * 0.19;
      existente.total = existente.subotal + existente.iva;
    } else {
      this.carrito.push({
        id_producto: this.ventaForm.id_producto,
        nombre_producto: prod ? prod.nombre : 'Producto',
        cantidad: Number(this.ventaForm.cantidad),
        precio: Number(this.ventaForm.precio),
        subtotal: this.ventaForm.subtotal,
        iva: this.ventaForm.iva,
        total: this.ventaForm.total
      });
    }  
    
    this.calcularTotalesCarrito();
    this.limpiarCamposProducto();
  }

  eliminarDelCarrito(index: number): void {
    this.carrito.splice(index, 1);
    this.calcularTotalesCarrito();
  }

  cambiarCantidadCarrito(index: number, delta: number): void {
    const item = this.carrito[index];
    const nuevaCant = item.cantidad + delta;

    if (nuevaCant <= 0) {
      this.eliminarDelCarrito(index);
      return;
    }

    item.cantidad = nuevaCant;
    item.subtotal = item.cantidad * item.precio;
    item.iva = item.subtotal * 0.19;
    item.total = item.subtotal + item.iva;
    this.calcularTotalesCarrito();
  }
  
  // guardar, procesar venta...
  procesarVenta(): void {
    if (this.guardando) return;

    if (this.esEditando) {
      this.guardando = true;
      this.sventas.editar(this.ventaForm.id_venta, this.ventaForm).subscribe({
        next: (res: any) => this.finalizarOperacion(res),
        error: () => this.guardando = false
      });
      return;
    }
    
    if (this.carrito.length === 0) {
      alert('Agregue el menos un producto al carrito antes de procesar la venta.');
      return;
    }

    this.guardando = true;
    const payload = {
      id_cliente: this.ventaForm.id_cliente,
      id_usuario: this.ventaForm.id_usuario,
      fecha: this.obtenerFechaLocal(),
      productos: this.carrito
    };
    
    this.sventas.insertar(payload).subscribe({
      next: (res: any) => this.finalizarOperacion(res),
      error: () => this.guardando = false
    });
  }
  
  private finalizarOperacion(res: any): void {
    this.guardando = false;
    alert(res.mensaje);
    if (res.resultado === 'OK') {
      this.cancelarEdicion();
      this.cargarDatosIniciales();
    }
  }  

// edicion, eliminar y limpieza ---
  seleccionarVenta(vta: any): void {
    this.esEditando = true;
    this.carrito = [];
    this.productosFiltrados = [];
    this.clientesFiltrados = [];
    const cli = this.listaClientes.find(c => c.id_cliente == vta.id_cliente);
    this.busquedaCliente = cli ? (cli.cedula ? `${cli.cedula} - ${cli.nombre}` : cli.nombre) : vta.clientes;
    this.busquedaProducto = `#${vta.id_producto} - ${vta.id_producto}`;
    this.ventaForm = {
      ...vta,
      cantidad: Number(vta.cantidad),
      precio: Number(vta.precio),
    };
    this.calcularVentas();
  }  

  borrar(id: number): void {
    if (confirm('¿Deseas eliminar este registro de venta?')) {
      this.sventas.eliminar(id).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.cargarDatosIniciales();
        }
      });
    }
  }

  cancelarEdicion(): void {
    this.esEditando = false;
    this.carrito = [];
    this.totalesCarrito = { subtotal: 0, iva: 0, total: 0 };
    this.limpiarCliente();
    this.limpiarCamposProducto();
    this.ventaForm = this.resetVentaForm();
  }

  limpiarCamposProducto(): void {
    this.busquedaProducto = '';
    this.productosFiltrados = [];
    this.ventaForm.id_producto = '';
    this.ventaForm.cantidad = 1;
    this.ventaForm.precio = 0;
    this.ventaForm.subtotal = 0;
    this.ventaForm.iva = 0;
    this.ventaForm.total = 0;
  }

  private resetVentaForm() {
    return {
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
  }

  private obtenerFechaLocal(): string {
    const f = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${f.getFullYear()}-${pad(f.getMonth() + 1)}-${pad(f.getDate())} ${pad(f.getHours())}:${pad(f.getMinutes())}:${pad(f.getSeconds())}`;
  }  
}
  

