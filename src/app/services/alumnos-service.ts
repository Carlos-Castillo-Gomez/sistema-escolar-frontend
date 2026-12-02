import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth-service';
import { ErrorsService } from './tools/errors-service';
import { ValidatorService } from './tools/validator-service';
import { AlumnoApi, DatosAlumno } from '../interfaces/usuarios.interfaces';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AlumnosService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private validatorService = inject(ValidatorService);
  private errorService = inject(ErrorsService);

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getSessionToken();
    return token
      ? new HttpHeaders({ 'Content-Type': 'application/json', Authorization: `Bearer ${token}` })
      : new HttpHeaders({ 'Content-Type': 'application/json' });
  }

  public esquemaAlumno(): any {
    return {
      id: 0,
      rol: 'alumno',
      matricula: '',
      first_name: '',
      last_name: '',
      email: '',
      password: '',
      confirmar_password: '',
      fecha_nacimiento: null,
      curp: '',
      rfc: '',
      edad: 0,
      telefono: '',
      ocupacion: 'Estudiante',
    };
  }

  public validarAlumno(data: any, editar: boolean) {
    const error: any = {};

    if (!this.validatorService.required(data['matricula'])) {
      error['matricula'] = this.errorService.required;
    }

    if (!this.validatorService.required(data['first_name'])) {
      error['first_name'] = this.errorService.required;
    }

    if (!this.validatorService.required(data['last_name'])) {
      error['last_name'] = this.errorService.required;
    }

    if (!this.validatorService.required(data['email'])) {
      error['email'] = this.errorService.required;
    } else if (!this.validatorService.max(data['email'], 40)) {
      error['email'] = this.errorService.max(40);
    } else if (!this.validatorService.email(data['email'])) {
      error['email'] = this.errorService.email;
    }

    if (!editar) {
      if (!this.validatorService.required(data['password'])) {
        error['password'] = this.errorService.required;
      }

      if (!this.validatorService.required(data['confirmar_password'])) {
        error['confirmar_password'] = this.errorService.required;
      }
    }

    if (!this.validatorService.required(data['fecha_nacimiento'])) {
      error['fecha_nacimiento'] = this.errorService.required;
    }

    if (!this.validatorService.required(data['curp'])) {
      error['curp'] = this.errorService.required;
    } else if (!this.validatorService.min(data['curp'], 18)) {
      error['curp'] = this.errorService.min(18);
    } else if (!this.validatorService.max(data['curp'], 18)) {
      error['curp'] = this.errorService.max(18);
    }

    if (!this.validatorService.required(data['rfc'])) {
      error['rfc'] = this.errorService.required;
    } else if (!this.validatorService.min(data['rfc'], 12)) {
      error['rfc'] = this.errorService.min(12);
    } else if (!this.validatorService.max(data['rfc'], 13)) {
      error['rfc'] = this.errorService.max(13);
    }

    if (!this.validatorService.required(data['edad'])) {
      error['edad'] = this.errorService.required;
    } else if (!this.validatorService.numeric(data['edad'])) {
      error['edad'] = 'El formato es solo números';
    }

    if (!this.validatorService.required(data['telefono'])) {
      error['telefono'] = this.errorService.required;
    }

    if (!this.validatorService.required(data['ocupacion'])) {
      error['ocupacion'] = this.errorService.required;
    }

    return error;
  }
  // Metodo para registrar un nuevo alumno en la base de datos
  // Creamos la funcion con la endpoint de la API y los datos del alumno a registrar
  public registrarAlumno(data: DatosAlumno): Observable<any> {
    // Llamada al endpoint de la API directamente en el return para registrar un nuevo alumno
    return this.http.post<any>(`${environment.url_api}/alumnos/`, data, {
      headers: this.getAuthHeaders(),
    });
  }

  public obtenerListaAlumnos(): Observable<AlumnoApi[]> {
    return this.http.get<AlumnoApi[]>(`${environment.url_api}/lista-alumnos/`, {
      headers: this.getAuthHeaders(),
    });
  }

  // Creamos la peticion GET para obtener los datos de un alumno por su id, esta funcion se llama desde e
  public obtenerAlumnoPorId(id: number): Observable<any> {
    return this.http.get<any>(`${environment.url_api}/alumnos/?id=${id}`, {
      headers: this.getAuthHeaders(),
    });
  }

  //Creamos la peticion PUT para actualizar los datos de un alumno por su id, esta funcion se llama desd
  public actualizarAlumno(data: any): Observable<any> {
    return this.http.put<any>(`${environment.url_api}/alumnos/`, data, {
      headers: this.getAuthHeaders(),
    });
  }

  //Creamos la peticion DELETE para eliminar un alumno por su id, esta funcion se llama desde el componente de registro-usuarios-screen cuando se elimina un alumno
  public eliminarAlumno(id: number): Observable<any> {
    return this.http.delete<any>(`${environment.url_api}/alumnos/?id=${id}`, {
      headers: this.getAuthHeaders(),
    });
  }
}
