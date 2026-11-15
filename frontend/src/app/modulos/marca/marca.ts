import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Marca as MarcaService } from '../../servicios/marca';

@Component({
  selector: 'app-marca',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './marca.html',
  styleUrl: './marca.css'
})
export class Marca implements OnInit {
  listaMarcas: any[] = [];
  esEditando: boolean = false;

  marcaForm: any = {
    id_marca: null,
    nombre: ''
  };

  constructor(private smarca: MarcaService) {}

  ngOnInit(): void {
    this.listarMarcas();
  }

  listarMarcas(): void {
    this.smarca.consulta().subscribe((res: any) => {
      this.listaMarcas = res;
    });
  }

  guardarMarca(): void {
    if (!this.marcaForm.nombre.trim()) {
      alert('Por favor ingrese el nombre de la marca.');
      return;
    }

    if (this.esEditando) {
      this.smarca.editar(this.marcaForm.id_marca, this.marcaForm).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.cancelarEdicion();
          this.listarMarcas();
        }
      });
    } else {
      this.smarca.insertar(this.marcaForm).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.cancelarEdicion();
          this.listarMarcas();
        }
      });
    }
  }

  seleccionarMarca(mar: any): void {
    this.esEditando = true;
    this.marcaForm = {
      id_marca: mar.id_marca,
      nombre: mar.nombre
    };
  }

  borrar(id: number): void {
    if (confirm('¿Seguro que deseas eliminar esta marca?')) {
      this.smarca.eliminar(id).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.listarMarcas();
        }
      });
    }
  }

  cancelarEdicion() {
    this.esEditando = false;
    this.marcaForm = { id_marca: null, nombre: '' };
  }
}
