import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Usuario as UsuarioService } from '../../servicios/usuario';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css'
})
export class Usuarios implements OnInit {
  listaUsuarios: any[] = [];
  esEditando: boolean = false;
  verClave: boolean = false;

  usuarioForm: any = {
    id_usuario: null,
    nombre: '',
    correo: '',
    clave: '',
    rol_usuario: ''
  };

  constructor(private susuario: UsuarioService) { }

  ngOnInit(): void {
    this.consultar();
  }

  consultar(): void {
    this.susuario.consulta().subscribe((res: any) => {
      this.listaUsuarios = res || [];
    });
  }

  guardar(): void {
    if (!this.usuarioForm.nombre || !this.usuarioForm.correo || !this.usuarioForm.clave || !this.usuarioForm.rol_usuario) {
      alert('Por favor completa todos los campos.');
      return;
    }

    if (this.esEditando) {
      this.susuario.editar(this.usuarioForm.id_usuario, this.usuarioForm).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.cancelar();
          this.consultar();
        }
      });
    } else {
      this.susuario.insertar(this.usuarioForm).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.cancelar();
          this.consultar();
        }
      });
    }
  }

  seleccionar(usr: any): void {
    this.esEditando = true;
    this.usuarioForm = { ...usr };
  }

  eliminar(id: number): void {
    if (confirm('¿Seguro que deseas eliminar este usuario?')) {
      this.susuario.eliminar(id).subscribe((res: any) => {
        if (res.resultado === 'OK') {
          alert(res.mensaje);
          this.consultar();
        }
      });
    }
  }

  cancelar(): void {
    this.esEditando = false;
    this.verClave = false;
    this.usuarioForm = {
      id_usuario: null,
      nombre: '',
      correo: '',
      clave: '',
      rol_usuario: ''
    };
  }
}
