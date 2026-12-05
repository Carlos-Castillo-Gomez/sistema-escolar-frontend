import { Component, inject, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { AuthService } from '../../services/auth-service';
import { Location } from '@angular/common';
import { RegistroAdmin } from '../../partials/registro-admin/registro-admin';
import { RegistroAlumnos } from '../../partials/registro-alumnos/registro-alumnos';
import { RegistroMaestros } from '../../partials/registro-maestros/registro-maestros';
import { ActivatedRoute } from '@angular/router';
import { AdministradoresService } from '../../services/administradores-service';
import { MaestrosService } from '../../services/maestros-service';
import { NotificationService } from '../../services/tools/notification-service';
import { AlumnosService } from '../../services/alumnos-service';

@Component({
  selector: 'app-registro-usuarios-screen',
  imports: [
    ...SHARED_IMPORTS,
    RegistroAdmin,
    RegistroAlumnos,
    RegistroMaestros
  ],
  templateUrl: './registro-usuarios-screen.html',
  styleUrl: './registro-usuarios-screen.scss',
})
export class RegistroUsuariosScreen implements OnInit {
  //Realizamos la inyección de dependencias para los servicios que se utilizarán en el componente
  // Inyectamos el servicio de autenticación para manejar la sesión del usuario
  public authService: AuthService = inject(AuthService);
  private location = inject(Location)
  private activatedRoute = inject(ActivatedRoute);
  private administradoresService = inject(AdministradoresService);
  private maestrosService = inject(MaestrosService);
  private notificationService = inject(NotificationService);
  private alumnosService = inject(AlumnosService);


  // Declarar variables globales que se utilizarán en el componente
  public editar: boolean = false;
  // JSON para almacenar los datos del usuario que se está registrando o editando
  public user: any = {};


  //Banderas para el tipo de usuario
  public isAdmin:boolean = false;
  public isAlumno:boolean = false;
  public isMaestro:boolean = false;

  public tipo_user:string = "";
  public tipo:string = "registro-usuarios";
  public rol:string = "";

  constructor() {}

  ngOnInit(): void {
    // Inicializamos el JSON de datos del usuario con los campos requeridos para el registro
    this.user.tipo_usuario = '';
    // Obtener el rol y id del usuario a editar desde la URL
    if(this.activatedRoute.snapshot.params['rol'] !== undefined) {
      this.rol = this.activatedRoute.snapshot.params['rol'];
    }
    if(this.activatedRoute.snapshot.params['id'] !== undefined) {
      this.user.id = this.activatedRoute.snapshot.params['id'];
    }

    //Si se recibe un rol y un id, se activa el modo de edicion
    if(this.rol !== "" && this.user.id !== 0) {
      this.editar = true;

      //Llamamos a la funcion para obtener los datos del usuario a editar
      this.obtenerUsuarioPorId();
    }
  }

// Funcion para obtener los datos del usuario a editar, dependiendo del rol se llama a la funcion correcta
  public obtenerUsuarioPorId(){
    if (this.rol === 'administrador') {
      //Logica para obtener un administrador por ID
      this.administradoresService.obtenerAdminPorId(this.user.id).subscribe({
        next: (response) => {
          this.user = response;
          // Verificar que los datos del administrador se hayan cargado correctamente
          console.log('Datos del administrador a editar:', this.user);

          // Asignar datos, soportando respuesta plana o anidada
          this.user.first_name = response.user?.first_name || response.first_name;
          this.user.last_name = response.user?.last_name || response.last_name;
          this.user.email = response.user?.email || response.email;

          //Establecer el tipo de usuario para mostrar el formulario correspondiente
          this.user.tipo_usuario = this.rol;
          this.tipo_user = this.rol;
          //Activar el formulario de administrador
          this.isAdmin = true;
        },
        error: (error) => {
          this.notificationService.error('No se pudo obtener los datos del administrador');
          console.log(error);
        },
      });
    } else if (this.rol === 'alumno') {
      //Logica para obtener un alumno por ID
      this.alumnosService.obtenerAlumnoPorId(this.user.id).subscribe({
        next: (response) => {
          this.user = response;
          // Verificar que los datos del alumno se hayan cargado correctamente
          console.log('Datos del alumno a editar:', this.user);

          // Asignar datos, soportando respuesta plana o anidada
          this.user.first_name = response.user?.first_name || response.first_name;
          this.user.last_name = response.user?.last_name || response.last_name;
          this.user.email = response.user?.email || response.email;

          //Establecer el tipo de usuario para mostrar el formulario correspondiente
          this.user.tipo_usuario = this.rol;
          this.tipo_user = this.rol;
          //Activar el formulario de alumno
          this.isAlumno = true;
        },
        error: (error) => {
          this.notificationService.error('No se pudo obtener los datos del alumno');
          console.log(error);
        },
      });
    } else if (this.rol === 'maestro') {
      //Logica para obtener un maestro por ID
      this.maestrosService.obtenerMaestroPorId(this.user.id).subscribe({
        next: (response) => {
          this.user = response;
          // Verificar que los datos del maestro se hayan cargado correctamente
          console.log('Datos del maestro a editar:', this.user);

          // Asignar datos, soportando respuesta plana o anidada
          this.user.first_name = response.user?.first_name || response.first_name;
          this.user.last_name = response.user?.last_name || response.last_name;
          this.user.email = response.user?.email || response.email;

          //Establecer el tipo de usuario para mostrar el formulario correspondiente
          this.user.tipo_usuario = this.rol;
          this.tipo_user = this.rol;
          //Activar el formulario de maestro
          this.isMaestro = true;
        },
        error: (error) => {
          this.notificationService.error('No se pudo obtener los datos del maestro');
          console.log(error);
        },
      });
    }
  }

  public goBack(){
    this.location.back();
  }

  public radioChange(event: any) {
    if(event.value === "administrador"){
      this.isAdmin = true;
      this.isAlumno = false;
      this.isMaestro = false;
      this.tipo_user = "administrador";
    }else if (event.value === "alumno"){
      this.isAdmin = false;
      this.isAlumno = true;
      this.isMaestro = false;
      this.tipo_user = "alumno";
    }else if (event.value === "maestro"){
      this.isAdmin = false;
      this.isAlumno = false;
      this.isMaestro = true;
      this.tipo_user = "maestro";
    }
  }

}
