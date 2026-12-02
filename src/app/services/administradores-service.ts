import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth-service';
import { ErrorsService } from './tools/errors-service';
import { ValidatorService } from './tools/validator-service';
import { DatosAdministrador } from '../interfaces/usuarios.interfaces';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AdministradoresService {
  //Inyectar los servicios para validaciones y errores
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private validatorService = inject(ValidatorService);
  private errorService = inject(ErrorsService);

  // Método para los headers de autenticación que sirven para enviar el token de sesión en las solicitudes HTTP
  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getSessionToken();
    return token
      ? new HttpHeaders({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` })
      : new HttpHeaders({ 'Content-Type': 'application/json' });
  }

  //Método para definir el esquema de validación para los datos del administrador
  public esquemaAdmin(): DatosAdministrador {
    return {
      rol: '',
      clave_admin: '',
      first_name: '',
      last_name: '',
      email: '',
      password: '',
      confirmar_password: '',
      telefono: '',
      rfc: '',
      edad: 0,
      ocupacion: ''
    };
  }

  public validarAdmin(data: DatosAdministrador, editar: boolean){

    // Lógica de validación para los datos del administrador
    const error: any = {};

    //Validaciones
    if(!this.validatorService.required(data["clave_admin"])){
      error["clave_admin"] = this.errorService.required;
    }

    if(!this.validatorService.required(data["first_name"])){
      error["first_name"] = this.errorService.required;
    }

    if(!this.validatorService.required(data["last_name"])){
      error["last_name"] = this.errorService.required;
    }

    if(!this.validatorService.required(data["email"])){
      error["email"] = this.errorService.required;
    }else if(!this.validatorService.max(data["email"], 40)){
      error["email"] = this.errorService.max(40);
    }else if (!this.validatorService.email(data['email'])) {
      error['email'] = this.errorService.email;
    }

    if(!editar){
      if(!this.validatorService.required(data["password"])){
        error["password"] = this.errorService.required;
      }

      if(!this.validatorService.required(data["confirmar_password"])){
        error["confirmar_password"] = this.errorService.required;
      }
    }

    if(!this.validatorService.required(data["rfc"])){
      error["rfc"] = this.errorService.required;
    }else if(!this.validatorService.min(data["rfc"], 12)){
      error["rfc"] = this.errorService.min(12);
    }else if(!this.validatorService.max(data["rfc"], 13)){
      error["rfc"] = this.errorService.max(13);
    }

    if(!this.validatorService.required(data["edad"])){
      error["edad"] = this.errorService.required;
    }else if(!this.validatorService.numeric(data["edad"])){
      error["edad"] = "El formato es solo números";
    }else if(data["edad"]<18){
      error["edad"] = "La edad debe ser mayor o igual a 18";
    }

    if(!this.validatorService.required(data["telefono"])){
      error["telefono"] = this.errorService.required;
    }

    if(!this.validatorService.required(data["ocupacion"])){
      error["ocupacion"] = this.errorService.required;
    }

    //Return JSON con los errores encontrados, si no hay errores el JSON estará vacío
    return error;
  }

  // Metodo para registrar un nuevo administrador en la base de datos
  // Creamos la funcion con la endpoint de la API y los datos del administrador a registrar
  public registrarAdmin(data: DatosAdministrador): Observable <any> {
    // Llamada al endpoint de la API directamente en el return para registrar un nuevo administrador
    return this.http.post<any>(`${environment.url_api}/admin/`, data, {headers: this.getAuthHeaders()});
  }

  // Metodo para obtener la lista de administradores desde la base de datos
  public obtenerListaAdmins(): Observable <any> {
    // Llamada al endpoint de la API directamente en el return para obtener la lista de administradores
    return this.http.get<any>(`${environment.url_api}/lista-admins/`, {headers: this.getAuthHeaders()});
  }

  // Creamos la peticion GET para obtener los datos de un administrador por su id, esta funcion se llama desde el componente de registro-usuarios-screen cuando se edita un administrador
  public obtenerAdminPorId(id: number): Observable <any> {
    return this.http.get<any>(`${environment.url_api}/admin/?id=${id}`, {headers: this.getAuthHeaders()});
  }

  //Creamos la peticion PUT para actualñizar los datos de un administrador por su id, esta funcion se llama desde el componente de registro-usuarios-screen cuando se edita un administrador
  public actualizarAdmin(data: any): Observable <any> {
    return this.http.put<any>(`${environment.url_api}/admin/`, data, {headers: this.getAuthHeaders()});
  }

  // Creamos la peticion DELETE para eliminar un administrador por su id, esta funcion se llama desde el modal de eliminar-user-modal cuando se confirma la eliminacion de un administrador
  public eliminarAdmin(id: number): Observable <any> {
    return this.http.delete<any>(`${environment.url_api}/admin/?id=${id}`, {headers: this.getAuthHeaders()});
  }

  // Creamos la peticion PATH para cambiar el estado del usuario a inactivo, esta funcion se llamara en el metodo eliminarUser() dentro del modal eliminar-user-modal.ts
  public desactivarAdmin(id: number): Observable <any> {
    return this.http.patch<any>(`${environment.url_api}/admin/?id=${id}`, { id }, {headers: this.getAuthHeaders()});
  }
}
