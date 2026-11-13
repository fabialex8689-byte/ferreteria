import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Departamento as DepartamentoService } from '../../servicios/departamento';

@Component({
  selector: 'app-departamento',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './departamento.html',
  styleUrl: './departamento.css'
})
export class Departamento implements OnInit {
  listaDepartamentos: any[] = [];
  esEditando: boolean = false;

  departamentoForm: any = {
    id_departamento: null,
    nombre: ''
  };

  constructor(private sdepartamento: DepartamentoService) {}

  ngOnInit(): void {
    this.listarDepartamentos();
  }

  listarDepartamentos(): void {
    this.sdepartamento.consulta().subscribe((res: any) => {
      this.listaDepartamentos = res;
    });
  }

  guardarDepartamento(): void {
    if (!this.departamentoForm.nombre.trim()) {
      alert('Por favor ingrese el nombre del departamento.');
      return;
    }

    if (this.esEditando) {
      this.sdepartamento.editar(this.departamentoForm.id_departamento, this.departamentoForm).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.cancelarEdicion();
          this.listarDepartamentos();
        }
      });
    } else {
      this.sdepartamento.insertar(this.departamentoForm).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.cancelarEdicion();
          this.listarDepartamentos();
        }
      });
    }
  }
  seleccionarDepartamento(dep: any): void {
    this.esEditando = true;
    this.departamentoForm = {
      id_departamento: dep.id_departamento,
      nombre: dep.nombre
    };
  }

  borrar(id: number): void {
    if (confirm('¿Seguro que deseas eliminar este departamento?')) {
      this.sdepartamento.eliminar(id).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.listarDepartamentos();
        }
      });
    }
  }

  cancelarEdicion(): void {
    this.esEditando = false;
    this.departamentoForm = { id_departamento: null, nombre: '' };
  }
}
