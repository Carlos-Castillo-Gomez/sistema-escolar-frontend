import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { EstadisticasApi } from '../interfaces/usuarios.interfaces';
import { AuthService } from './auth-service';

@Injectable({
  providedIn: 'root',
})
export class GraficasService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  public obtenerEstadisticas(): Observable<EstadisticasApi> {
    const token = this.authService.getSessionToken();
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + token,
    });
    return this.http.get<EstadisticasApi>(`${environment.url_api}/estadisticas/`, { headers });
  }
}
