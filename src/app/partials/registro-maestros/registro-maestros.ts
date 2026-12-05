import { Component, inject, Input, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { MaestrosService } from '../../services/maestros-service';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { provideNativeDateAdapter } from '@angular/material/core';
import { NotificationService } from '../../services/tools/notification-service';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';

@Component({
  selector: 'app-registro-maestros',
  standalone: true,
  imports: [...SHARED_IMPORTS, MatDatepickerModule, MatCheckboxModule],
  providers: [provideNativeDateAdapter()],
  templateUrl: './registro-maestros.html',
  styleUrl: './registro-maestros.scss',
})
export class RegistroMaestros implements OnInit {
  @Input() rol: string = '';
  @Input() datos_user: any = {};

  //Inyectar el servicio Location para poder regresar a la página anterior
  private location = inject(Location);
  //Inyectar el servicio de administradores para poder registrar y actualizar los datos del administrador
  private maestrosService = inject(MaestrosService);
  //Inyectar el servicio de notificaciones para mostrar mensajes al usuario
  private notificationService = inject(NotificationService);

  private activatedRoute = inject(ActivatedRoute);
  private router = inject(Router);

  public maestro: any = {};
  public errors: any = {};
  public editar: boolean = false;
  public idUser: number = 0;

  public materias: any[] = []; // Lista de materias

  public hide_1: boolean = false;
  public hide_2: boolean = false;
  public inputType_1: string = 'password';
  public inputType_2: string = 'password';

  constructor() {}

  ngOnInit(): void {
    this.materias = this.maestrosService.getMaterias();

    //Primero validamos si existe un rol y un ID, si es asi, estamos en modo de edición, si no, estamos en modo de registro
    if (this.activatedRoute.snapshot.params['id'] !== undefined) {
      this.editar = true;
      //Asignamos a nuestra variable globarl el valor del ID que viene por la URL
      this.idUser = this.activatedRoute.snapshot.params['id'];
      //Al iniciar la vista asignamos los datos del user
      this.maestro = this.datos_user;
      const materiasGuardadas = this.maestro.materias_json ?? this.maestro.materias_array;
      if (typeof materiasGuardadas === 'string' && !materiasGuardadas.trim()) {
        this.maestro.materias_json = [];
      } else if (typeof materiasGuardadas === 'string') {
        try {
          const parsedMaterias: unknown = JSON.parse(materiasGuardadas);
          if (Array.isArray(parsedMaterias)) {
            this.maestro.materias_json = parsedMaterias;
          } else {
            this.notificationService.error('No se pudieron cargar las materias del maestro');
            this.maestro.materias_json = [];
          }
        } catch (error) {
          console.error('No se pudieron interpretar las materias del maestro:', error);
          this.notificationService.error('No se pudieron cargar las materias del maestro');
          this.maestro.materias_json = [];
        }
      } else if (Array.isArray(materiasGuardadas)) {
        this.maestro.materias_json = materiasGuardadas;
      } else {
        this.maestro.materias_json = [];
      }
    } else {
      //Si no hay ID, estamos en modo de registro, entonces inicializamos el objeto maestro con los datos del usuario
      this.maestro = this.maestrosService.esquemaMaestro();
      this.maestro.rol = this.rol;
    }
    console.log('Datos del maestro:', this.maestro);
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

  // Manejo de la selección múltiple de materias[cite: 10]
  public checkboxChange(event: any, nombreMateria: string): void {
    if (event.checked) {
      this.maestro.materias_json.push(nombreMateria);
    } else {
      const index = this.maestro.materias_json.indexOf(nombreMateria);
      if (index > -1) {
        this.maestro.materias_json.splice(index, 1);
      }
    }
  }

  public isMateriaSelected(nombreMateria: string): boolean {
    return this.maestro.materias_json && this.maestro.materias_json.includes(nombreMateria);
  }

  public registrar(): void {
    this.errors = {};
    this.errors = this.maestrosService.validarMaestro(this.maestro, this.editar);

    console.log('Errores de validación:', this.errors);

    if (Object.keys(this.errors).length > 0) {
      return;
    }

    //Validar que las contraseñas coincidan
    if (this.maestro.password !== this.maestro.confirmar_password) {
      this.errors['confirmar_password'] = 'Las contraseñas no coinciden';
      this.notificationService.error('Las contraseñas no coinciden');
      this.maestro.password = '';
      this.maestro.confirmar_password = '';
      return;
    }

    //Lógica para registrar o actualizar los datos del maestro
    this.maestrosService.registrarMaestro(this.maestro).subscribe(
      (response) => {
        //Dentro del response se puede obtener el mensaje de éxito o error del backend, así como los datos del
        console.log('Respuesta del backend:', response);
        this.notificationService.success('Maestro registrado correctamente');
        this.regresar();
      },
      (error) => {
        console.error('Error al registrar el maestro:', error);
        this.notificationService.error('Error al registrar el maestro');
      },
    );
  }

  public actualizar(): void {
    // Lógica para validar si el usuario maestro trae datos o no en los campos del formulario
    this.errors = {};
    this.errors = this.maestrosService.validarMaestro(this.maestro, this.editar);
    if (Object.keys(this.errors).length > 0) {
      return;
    }

    // Llamamos a la funcion para actualizar al maestro, esta funcion se encuentra en el servicio de maestros
    this.maestrosService.actualizarMaestro(this.maestro).subscribe({
      next: (response) => {
        console.log('Respuesta del backend:', response);
        this.notificationService.success('Maestro actualizado correctamente');
        //Si se actualiza correctamente, redirigimos al listado de maestros
        this.router.navigate(['/maestros']);
      },
      error: (error) => {
        console.error('Error al actualizar el maestro:', error);
        this.notificationService.error('Error al actualizar el maestro');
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
