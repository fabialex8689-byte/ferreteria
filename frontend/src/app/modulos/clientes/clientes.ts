import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Clientes as ClientesService } from '../../servicios/clientes';
import { Ciudad as CiudadService } from '../../servicios/ciudad';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './clientes.html',
  styleUrl: './clientes.css'
})
export class Clientes implements OnInit {
  listaClientes: any[] = [];
  listaCiudades: any[] = [];
  esEditando: boolean = false;

  // Modelo alineado a los atributos comunes de un cliente
  clienteForm: any = {
    id_cliente: null,
    cedula: '',
    nombre: '',
    telefono: '',
    correo: '',
    direccion: '',
    id_ciudad: ''
  };

  constructor(
    private sclientes: ClientesService,
    private sciudad: CiudadService
  ) {}

  ngOnInit(): void {
    // Aquí se consulta de la API 
    this.listarClientes();
    this.cargarCiudades();
  }

  listarClientes(): void {
    this.sclientes.consulta().subscribe((res: any) => {
      this.listaClientes = res;
    });
  }

  cargarCiudades(): void {
    this.sciudad.consulta().subscribe((res: any) => {
      this.listaCiudades = res;
    });
  }

  guardarCliente(): void {
    if (!this.clienteForm.nombre.trim() || !this.clienteForm.id_ciudad) {
      alert('Por favor ingrese el nombre del cliente y seleccione una ciudad.');
      return;
    }

    if (this.esEditando) {
      this.sclientes.editar(this.clienteForm.id_cliente, this.clienteForm).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.cancelarEdicion();
          this.listarClientes();
        }
      });
    } else {
      this.sclientes.insertar(this.clienteForm).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.cancelarEdicion();
          this.listarClientes();
        }
      });
    }
  }

  seleccionarCliente(cli: any): void {
    this.esEditando = true;
    this.clienteForm = {
      id_cliente: cli.id_cliente,
      cedula: cli.cedula || '',
      nombre: cli.nombre,
      telefono: cli.telefono,
      correo: cli.correo,
      direccion: cli.direccion,
      id_ciudad: cli.id_ciudad
    };
  }

  borrar(id: number): void {
    if (confirm('¿Seguro que deseas eliminar este cliente?')) {
      this.sclientes.eliminar(id).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.listarClientes();
        }
      });
    }
  }

  cancelarEdicion(): void {
    this.esEditando = false;
    this.clienteForm = { id_cliente: null, cedula: '', nombre: '', telefono: '', correo: '', direccion: '', id_ciudad: '' };
  }
}
