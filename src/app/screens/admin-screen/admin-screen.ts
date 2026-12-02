import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { AuthService } from '../../services/auth-service';
import { AdministradoresService } from '../../services/administradores-service';
import { NotificationService } from '../../services/tools/notification-service';
import { AdministradorApi } from '../../interfaces/usuarios.interfaces';
import { EliminarUserModal } from '../../modals/eliminar-user-modal/eliminar-user-modal';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-admin-screen',
  imports: [...SHARED_IMPORTS],
  templateUrl: './admin-screen.html',
  styleUrl: './admin-screen.scss',
})
export class AdminScreen implements OnInit {
  private authService = inject(AuthService);
  private administradoresService = inject(AdministradoresService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  private dialog = inject(MatDialog);
  public name_user: string = '';
  public rol: string = '';
  public cargando: boolean = false;

  public administradores: AdministradorApi[] = [];
  public pageSize = 5;
  public pageIndex = 0;

  public get totalPages(): number {
    return Math.ceil(this.administradores.length / this.pageSize);
  }

  public get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index);
  }

  public get administradoresPaginados(): AdministradorApi[] {
    const start = this.pageIndex * this.pageSize;
    return this.administradores.slice(start, start + this.pageSize);
  }

  ngOnInit(): void {
    // El nombre y el rol se toman de las cookies de sesión guardadas al iniciar sesión
    this.name_user = this.authService.getUserCompleteName();
    this.rol = this.authService.getUserRole();
    // Se obtiene la lista de administradores al cargar la pantalla
    this.obtenerAdmins();
  }

  // Obtiene la lista de administradores y la asigna a la tabla
  public obtenerAdmins(): void {
    this.cargando = true;
    this.administradoresService
      .obtenerListaAdmins()
      .pipe(finalize(() => (this.cargando = false)))
      .subscribe({
        next: (response) => {
          this.administradores = response;
          this.pageIndex = 0;
          console.log('Lista de administradores:', response);
        },
        error: () =>
          this.notificationService.error('No se pudo obtener la lista de administradores'),
      });
  }

  public cambiarTamanoPagina(value: string): void {
    this.pageSize = Number(value);
    this.pageIndex = 0;
  }

  public cambiarPagina(pageIndex: number): void {
    if (pageIndex >= 0 && pageIndex < this.totalPages) {
      this.pageIndex = pageIndex;
    }
  }

  // Redirige al formulario de registro en modo edición para el administrador seleccionado
  public goEditar(id: number): void {
    this.router.navigate(['/registro-usuarios', 'administrador', id]);
  }

  //Metodo para eliminar un administrador, se muestra una confirmación antes de eliminar
  public delete(id: number): void {
    // Se obtiene el ID del usuario en sesión, es decir, quien intenta eliminar al administrador
    const idUserSession = Number(this.authService.getUserId());

    // Si el usuario en sesión es el mismo que el administrador que se intenta eliminar, se muestra un error
    if (idUserSession === id) {
      this.notificationService.error('No puedes eliminar tu propia cuenta de administrador.');
      return;
    }

    // Si el usuario en sesión es diferente al administrador que se intenta eliminar o es cualquier otro
    const dialogRef = this.dialog.open(EliminarUserModal, {
      data: { id: id, rol: 'administrador' }, // Se pasan valores a través del componente
      height: '288px',
      width: '328px',
    });

    // Después de cerrar el modal, se actualiza la lista de administradores
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result?.isDelete) {
        this.obtenerAdmins();
      } else {
        this.notificationService.error('Administrador no se ha podido eliminar.');
      }
    });
  }
}
