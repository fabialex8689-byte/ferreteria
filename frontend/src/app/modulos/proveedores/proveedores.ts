import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Proveedor as ProveedorService } from '../../servicios/proveedor';
import { Ciudad as CiudadService } from '../../servicios/ciudad';

@Component({
  selector: 'app-proveedores',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styleUrl: './proveedores.css',
  templateUrl: './proveedores.html'
})
export class Proveedores implements OnInit {
  // Matriz principal para la consulta
  listaProveedores: any[] = [];
  listaCiudades: any[] = [];
  esEditando: boolean = false;

  // Modelo del formulario alineado con las columnas de tu Base de Datos
  proveedorForm: any = {
    id_proveedor: null,
    razon_social: '',
    contacto: '',
    correo: '',
    direccion: '',
    id_ciudad: ''
  };

  constructor(
      private sproveedor: ProveedorService,
      private sciudad: CiudadService
  ) {}

  ngOnInit(): void {
    // Aquí se consulta de la API
    this.listarProveedores();
    this.cargarCiudades();
  }

  listarProveedores(): void {
    this.sproveedor.consulta().subscribe((res: any) => {
      this.listaProveedores = res;
    });
  }

  cargarCiudades(): void {
    this.sciudad.consulta().subscribe((res: any) => {
      this.listaCiudades = res;
    });
  }

  guardarProveedor(): void {
    if (!this.proveedorForm.razon_social.trim() || !this.proveedorForm.id_ciudad) {
      alert('Por favor ingrese el nombre del proveedor y seleccione una ciudad.');
      return;
    }

    if (this.esEditando) {
      this.sproveedor.editar(this.proveedorForm.id_proveedor, this.proveedorForm).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.cancelarEdicion();
          this.listarProveedores();
        }
      });
    } else {
      this.sproveedor.insertar(this.proveedorForm).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.cancelarEdicion();
          this.listarProveedores();
        }
      });
    }
  }

    // Prepara el formulario con los datos de la fila seleccionada
  seleccionarProveedor(prov: any): void {
    this.esEditando = true;
    this.proveedorForm = {
      id_proveedor: prov.id_proveedor,
      razon_social: prov.razon_social,
      contacto: prov.contacto,
      correo: prov.correo,
      direccion: prov.direccion,
      id_ciudad: prov.id_ciudad
    };
  }
  
    // Simulación del método eliminar
  borrar(id: number): void {
    if (confirm('¿Seguro que deseas eliminar este proveedor?')) {
      this.sproveedor.eliminar(id).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.listarProveedores();
        }
      });
    }
  }
  
  // Restablece el formulario al modo inserción normal
  cancelarEdicion(): void {
    this.esEditando = false;
    this.proveedorForm = { id_proveedor: null, razon_social: '', contacto: '', correo: '', direccion: '', id_ciudad: '' };
  }
  
}
