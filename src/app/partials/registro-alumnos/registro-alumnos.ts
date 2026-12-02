import { Component, inject, Input, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { AlumnosService } from '../../services/alumnos-service';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { NotificationService } from '../../services/tools/notification-service';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';

@Component({
  selector: 'app-registro-alumnos',
  standalone: true,
  imports: [...SHARED_IMPORTS, MatDatepickerModule],
  providers: [provideNativeDateAdapter()],
  templateUrl: './registro-alumnos.html',
  styleUrl: './registro-alumnos.scss',
})
export class RegistroAlumnos implements OnInit {
  @Input() rol: string = '';
  @Input() datos_user: any = {};

  //Inyectar el servicio Location para poder regresar a la página anterior
  private location = inject(Location);
  //Inyectar el servicio de administradores para poder registrar y actualizar los datos del administrador
  private alumnosService = inject(AlumnosService);
  //Inyectar el servicio de notificaciones para mostrar mensajes al usuario
  private notificationService = inject(NotificationService);

  private activatedRoute = inject(ActivatedRoute);
  private router = inject(Router);

  public alumno: any = {};
  public errors: any = {};
  public editar: boolean = false;
  public idUser: number = 0;

  public hide_1: boolean = false;
  public hide_2: boolean = false;
  public inputType_1: string = 'password';
  public inputType_2: string = 'password';

  constructor() {}

  ngOnInit(): void {
    //Primero validamos si existe un rol y un ID, si es asi, estamos en modo de edición, si no, estamos en modo de registro
    if (this.activatedRoute.snapshot.params['id'] !== undefined) {
      this.editar = true;
      //Asignamos a nuestra variable globarl el valor del ID que viene por la URL
      this.idUser = this.activatedRoute.snapshot.params['id'];
      //Al iniciar la vista asignamos los datos del user
      this.alumno = this.datos_user;
    } else {
      //Si no hay ID, estamos en modo de registro, entonces inicializamos el objeto alumno con los datos del usuario
      this.alumno = this.alumnosService.esquemaAlumno();
      this.alumno.rol = this.rol;
    }
    console.log('Datos del alumno:', this.alumno);
  }

  public regresar(): void {
    this.location.back();
  }

  public showPassword(): void {
    if (this.inputType_1 === 'password') {
      this.inputType_1 = 'text';
      this.hide_1 = true;
    } else {
      this.inputType_1 = 'password';
      this.hide_1 = false;
    }
  }

  public showPwdConfirmar(): void {
    if (this.inputType_2 === 'password') {
      this.inputType_2 = 'text';
      this.hide_2 = true;
    } else {
      this.inputType_2 = 'password';
      this.hide_2 = false;
    }
  }

  public registrar(): void {
    this.errors = {};
    this.errors = this.alumnosService.validarAlumno(this.alumno, this.editar);

    console.log('Errores de validación:', this.errors);

    if (Object.keys(this.errors).length > 0) {
      return;
    }
    //Validar que las contraseñas coincidan
    if (this.alumno.password !== this.alumno.confirmar_password) {
      this.errors['confirmar_password'] = 'Las contraseñas no coinciden';
      this.notificationService.error('Las contraseñas no coinciden');
      this.alumno.password = '';
      this.alumno.confirmar_password = '';
      return;
    }

    //Lógica para registrar o actualizar los datos del alumno
    this.alumnosService.registrarAlumno(this.alumno).subscribe(
      (response) => {
        //Dentro del response se puede obtener el mensaje de éxito o error del backend, así como los datos del
        console.log('Respuesta del backend:', response);
        this.notificationService.success('Alumno registrado correctamente');
        this.regresar();
      },
      (error) => {
        console.error('Error al registrar el alumno:', error);
        this.notificationService.error('Error al registrar el alumno');
      },
    );
  }

  public actualizar(): void {
    // Lógica para validar si el usuario alumno trae datos o no en los campos del formulario
    this.errors = {};
    this.errors = this.alumnosService.validarAlumno(this.alumno, this.editar);
    if (Object.keys(this.errors).length > 0) {
      return;
    }

    // Llamamos a la funcion para actualizar al alumno, esta funcion se encuentra en el servicio de alumnos
    this.alumnosService.actualizarAlumno(this.alumno).subscribe({
      next: (response) => {
        console.log('Respuesta del backend:', response);
        this.notificationService.success('Alumno actualizado correctamente');
        //Si se actualiza correctamente, redirigimos al listado de alumnos
        this.router.navigate(['/alumnos']);
      },
      error: (error) => {
        console.error('Error al actualizar el alumno:', error);
        this.notificationService.error('Error al actualizar el alumno');
      },
    });
  }

  public soloLetras(event: KeyboardEvent): void {
    const charCode = event.key.charCodeAt(0);

    if (
      !(charCode >= 65 && charCode <= 90) &&
      !(charCode >= 97 && charCode <= 122) &&
      charCode !== 32
    ) {
      event.preventDefault();
    }
  }
}
