import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { AuthService } from '../../services/auth-service';
import { AlumnosService } from '../../services/alumnos-service';
import { NotificationService } from '../../services/tools/notification-service';
import { AlumnoApi } from '../../interfaces/usuarios.interfaces';
import { EliminarUserModal } from '../../modals/eliminar-user-modal/eliminar-user-modal';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-alumnos-screen',
  imports: [...SHARED_IMPORTS],
  templateUrl: './alumnos-screen.html',
  styleUrl: './alumnos-screen.scss',
})
export class AlumnosScreen implements OnInit {
  private authService = inject(AuthService);
  private alumnosService = inject(AlumnosService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  public name_user: string = '';
  public rol: string = '';
  public cargando: boolean = false;

  public displayedColumns: string[] = [
    'matricula',
    'nombre',
    'apellidos',
    'email',
    'fecha_nacimiento',
    'curp',
    'rfc',
    'edad',
    'telefono',
    'ocupacion',
    'editar',
    'eliminar',
  ];

  public dataSource = new MatTableDataSource<AlumnoApi>([]);

  constructor() {
    this.dataSource.sortingDataAccessor = (alumno, property) => {
      switch (property) {
        case 'matricula':
          return alumno.matricula;
        case 'nombre':
          return alumno.user.first_name;
        case 'apellidos':
          return alumno.user.last_name;
        default:
          return '';
      }
    };
    this.dataSource.filterPredicate = (alumno, filter) => {
      const searchableValues = [
        alumno.matricula,
        alumno.user.first_name,
        alumno.user.last_name,
        `${alumno.user.first_name} ${alumno.user.last_name}`,
        alumno.user.email,
        alumno.curp,
        alumno.rfc,
        alumno.telefono,
        alumno.ocupacion,
      ];
      return searchableValues.some((value) =>
        String(value ?? '')
          .toLocaleLowerCase()
          .includes(filter),
      );
    };
  }

  @ViewChild(MatSort) set sort(sort: MatSort | undefined) {
    if (sort) {
      this.dataSource.sort = sort;
    }
  }

  // La tabla está dentro de un @if, por eso el paginador se asigna cuando aparece en la vista
  @ViewChild(MatPaginator) set paginator(paginator: MatPaginator | undefined) {
    if (paginator) {
      this.dataSource.paginator = paginator;
    }
  }

  ngOnInit(): void {
    this.name_user = this.authService.getUserCompleteName();
    this.rol = this.authService.getUserRole();
    this.obtenerAlumnos();
  }

  public obtenerAlumnos(): void {
    this.cargando = true;
    this.alumnosService.obtenerListaAlumnos().subscribe({
      next: (response) => {
        this.dataSource.data = response;
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
        this.notificationService.error('No se pudo obtener la lista de alumnos');
      },
    });
  }

  public aplicarFiltro(value: string): void {
    this.dataSource.filter = value.trim().toLocaleLowerCase();
    this.dataSource.paginator?.firstPage();
  }

  // idAlumno identifica el registro; idUsuario es la cuenta asociada, que es la que se guarda en la sesión
  // Redirige al formulario de registro en modo edición para el alumno seleccionado
  public goEditar(id: number): void {
    this.router.navigate(['/registro-usuarios', 'alumno', id]);
  }

  public delete(idAlumno: number) {
    // Se obtiene el ID del usuario en sesión, es decir, quien intenta eliminar al alumno
    const idUserSession = Number(this.authService.getUserId());
    const alumno = this.dataSource.data.find((item) => item.id === idAlumno);
    const idUserAlumno = alumno?.user.id;
    // Administrador y maestro pueden eliminar cualquier alumno
    // Alumno solo puede eliminar su propio registro
    if (
      this.rol === 'administrador' ||
      this.rol === 'maestro' ||
      (this.rol === 'alumno' && idUserSession === idUserAlumno)
    ) {
      //Si es administrador o es alumno, es decir, cumple la condición, se puede eliminar
      const dialogRef = this.dialog.open(EliminarUserModal, {
        data: { id: idAlumno, rol: 'alumno' }, //Se pasan valores a través del componente
        height: '288px',
        width: '328px',
      });
      //Después de cerrar el modal, se actualiza la lista de alumnos para reflejar los cambios
      dialogRef.afterClosed().subscribe((result) => {
        if (result?.isDelete) {
          this.obtenerAlumnos();
        } else {
          this.notificationService.error('Alumno no se ha podido eliminar.');
        }
      });
    }else {
      this.notificationService.error('No tienes permisos para eliminar este alumno.');
    }
  }
}
