import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { AuthService } from '../../services/auth-service';
import { MaestrosService } from '../../services/maestros-service';
import { NotificationService } from '../../services/tools/notification-service';
import { MaestroApi } from '../../interfaces/usuarios.interfaces';
import { EliminarUserModal } from '../../modals/eliminar-user-modal/eliminar-user-modal';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-maestros-screen',
  imports: [...SHARED_IMPORTS],
  templateUrl: './maestros-screen.html',
  styleUrl: './maestros-screen.scss',
})
export class MaestrosScreen implements OnInit {
  private authService = inject(AuthService);
  private maestrosService = inject(MaestrosService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  public name_user: string = '';
  public rol: string = '';
  public cargando: boolean = false;

  public displayedColumns: string[] = [
    'id_trabajador',
    'nombre',
    'apellidos',
    'email',
    'fecha_nacimiento',
    'telefono',
    'rfc',
    'cubiculo',
    'area_investigacion',
    'editar',
    'eliminar',
  ];

  public dataSource = new MatTableDataSource<MaestroApi>([]);

  constructor() {
    this.dataSource.sortingDataAccessor = (maestro, property) => {
      switch (property) {
        case 'id_trabajador':
          return maestro.id_trabajador;
        case 'nombre':
          return maestro.user.first_name;
        case 'apellidos':
          return maestro.user.last_name;
        default:
          return '';
      }
    };
    this.dataSource.filterPredicate = (maestro, filter) => {
      const searchableValues = [
        maestro.id_trabajador,
        maestro.user.first_name,
        maestro.user.last_name,
        `${maestro.user.first_name} ${maestro.user.last_name}`,
        maestro.user.email,
        maestro.rfc,
        maestro.telefono,
        maestro.cubiculo,
        maestro.area_investigacion,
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
    this.obtenerMaestros();
  }

  public obtenerMaestros(): void {
    this.cargando = true;
    this.maestrosService.obtenerListaMaestros().subscribe({
      next: (response) => {
        this.dataSource.data = response;
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
        this.notificationService.error('No se pudo obtener la lista de maestros');
      },
    });
  }

  public aplicarFiltro(value: string): void {
    this.dataSource.filter = value.trim().toLocaleLowerCase();
    this.dataSource.paginator?.firstPage();
  }

  // Redirige al formulario de registro en modo edición para el maestro seleccionado
  public goEditar(id: number): void {
    this.router.navigate(['/registro-usuarios', 'maestro', id]);
  }

  public delete(idUser: number) {
    // Se obtiene el ID del usuario en sesión, es decir, quien intenta eliminar al maestro
    const idUserSession = Number(this.authService.getUserId());
    // ---------- Pero el parámetro idUser (el de la función) es el ID del maestro que se quiere eliminar
    // Administrador puede eliminar cualquier maestro
    // Maestro solo puede eliminar su propio registro
    if (this.rol === 'administrador' || (this.rol === 'maestro' && idUserSession === idUser)) {
      //Si es administrador o es maestro, es decir, cumple la condición, se puede eliminar
      const dialogRef = this.dialog.open(EliminarUserModal, {
        data: { id: idUser, rol: 'maestro' }, //Se pasan valores a través del componente
        height: '288px',
        width: '328px',
      });

      //Después de cerrar el modal, se actualiza la lista de maestros para reflejar los cambios
      dialogRef.afterClosed().subscribe((result) => {
        if (result.isDelete) {
          this.obtenerMaestros();
        } else {
          this.notificationService.error('Maestro no se ha podido eliminar.');
        }
      });
    }else {
      this.notificationService.error('No tienes permisos para eliminar este maestro.');
    }
  }
}
