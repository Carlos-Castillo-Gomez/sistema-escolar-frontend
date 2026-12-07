// Creamos estas interfaces para mantener más limpio el codigo
// Tambien para dividirlo por tipo de usuario
// La ventaja es que se pueden importar y ya no se ven tan largas las clases de los servicios
//No se saturan de código y se pueden mantener más organizadas las clases de los servicios

//Interfaz datos de usuario de administrador
export interface DatosAdministrador {
  rol: string;
  clave_admin: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  confirmar_password: string;
  telefono: string;
  rfc: string;
  edad: number;
  ocupacion: string;
}
// Interfaz datos de usuario de maestro
export interface DatosMaestro {
  id: number;
  id_trabajador: number;
  first_name: string;
  last_name: string;
  email: string;
  fecha_nacimiento: string;
  telefono: string;
  rfc: string;
  cubiculo: string;
  area_investigacion: number;
}

// Interfaz datos de usuario de alumno
export interface DatosAlumno {
  id: number;
  matricula: number;
  first_name: string;
  last_name: string;
  email: string;
  fecha_nacimiento: string;
  curp: string;
  rfc: string;
  edad: number;
  telefono: string;
  ocupacion: string;
}

export interface UsuarioApi {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
}

export interface AdministradorApi {
  id: number;
  clave_admin: string;
  rfc: string;
  ocupacion: string;
  user: Pick<UsuarioApi, 'first_name' | 'last_name' | 'email'>;
}

export interface AlumnoApi {
  id: number;
  matricula: number;
  fecha_nacimiento: string;
  curp: string;
  rfc: string;
  edad: number;
  telefono: string;
  ocupacion: string;
  user: UsuarioApi;
}

export interface MaestroApi {
  id: number;
  id_trabajador: number;
  fecha_nacimiento: string;
  telefono: string;
  rfc: string;
  cubiculo: string;
  area_investigacion: string | number;
  user: UsuarioApi;
}

// Elemento de una gráfica: etiqueta (eje X o sector) y su total
export interface DatoGrafica {
  etiqueta: string;
  total: number;
}

// Respuesta de /estadisticas/ con los datos agregados de las gráficas
export interface EstadisticasApi {
  usuarios_por_rol: {
    administradores: number;
    maestros: number;
    alumnos: number;
  };
  materias_mas_impartidas: DatoGrafica[];
  maestros_por_area: DatoGrafica[];
  alumnos_por_edad: DatoGrafica[];
}
