import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Ciudad as CiudadService } from '../../servicios/ciudad';
import { Departamento as DepartamentoService } from '../../servicios/departamento';

@Component({
  selector: 'app-ciudad',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ciudad.html',
  styleUrl: './ciudad.css'
})
export class Ciudad implements OnInit {
  listaCiudades: any[] = [];
  listaDepartamentos: any[] = [];
  esEditando: boolean = false;

  ciudadForm: any = {
    id_ciudad: null,
    nombre: '',
    id_departamento: ''
  };

  constructor(
    private sciudad: CiudadService,
    private sdepartamento: DepartamentoService
  ) {}

  ngOnInit(): void {
    this.listarCiudades();
    this.cargarDepartamentos();
  }

  listarCiudades(): void {
    this.sciudad.consulta().subscribe((res: any) => {
      this.listaCiudades = res;
    });
  }

  cargarDepartamentos(): void {
    this.sdepartamento.consulta().subscribe((res: any) => {
      this.listaDepartamentos = res;
    });
  }

  guardarCiudad(): void {
    if (!this.ciudadForm.nombre.trim() || !this.ciudadForm.id_departamento) {
      alert('Por favor ingrese el nombre de la ciudad y seleccione un departamento.');
      return;
    }

    if (this.esEditando) {
      this.sciudad.editar(this.ciudadForm.id_ciudad, this.ciudadForm).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.cancelarEdicion();
          this.listarCiudades();
        }
      });
    } else {
      this.sciudad.insertar(this.ciudadForm).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.cancelarEdicion();
          this.listarCiudades();
        }
      });
    }
  }

  seleccionarCiudad(ciu: any): void {
    this.esEditando = true;
    this.ciudadForm = {
      id_ciudad: ciu.id_ciudad,
      nombre: ciu.nombre,
      id_departamento: ciu.id_departamento
    };
  }

  borrar(id: number): void {
    if (confirm('¿Seguro que deseas eliminar esta ciudad?')) {
      this.sciudad.eliminar(id).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.listarCiudades();
        }
      });
    }
  }

  cancelarEdicion(): void {
    this.esEditando = false;
    this.ciudadForm = {
      id_ciudad: null,
      nombre: '',
      id_departamento: ''
    };
  }
}

