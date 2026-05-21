export type RolNombre = "Administrador" | "Chofer" | "Solicitante";

export type EstadoVehiculo =
  | "disponible"
  | "apartado"
  | "en_uso"
  | "mantenimiento"
  | "fuera_servicio";

export type EstadoSolicitud =
  | "pendiente"
  | "aprobada"
  | "rechazada"
  | "cancelada"
  | "modificada";

export type EstadoSalida = "programada" | "en_curso" | "finalizada" | "cancelada";
export type VistaApp =
  | "dashboard"
  | "agenda"
  | "vehiculos"
  | "solicitudes"
  | "salidas"
  | "combustible"
  | "bitacora"
  | "fallas"
  | "mantenimiento"
  | "reportes"
  | "usuarios"
  | "configuracion";

export interface Rol {
  id_rol: number;
  nombre_rol: RolNombre;
  descripcion: string;
}

export interface Usuario {
  id_usuario: number;
  id_rol: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  departamento: string;
  estado: "activo" | "inactivo";
}

export interface Vehiculo {
  id_vehiculo: number;
  placas: string;
  marca: string;
  modelo: string;
  anio: number;
  tipo: string;
  capacidad_pasajeros: number;
  estado_actual: EstadoVehiculo;
  kilometraje_actual: number;
  nivel_combustible_actual: number;
  observaciones: string;
}

export interface SolicitudVehiculo {
  id_solicitud: number;
  id_solicitante: number;
  id_vehiculo: number;
  destino: string;
  ubicacion_destino: string;
  motivo_salida: string;
  tipo_salida: string;
  fecha_hora_salida: string;
  fecha_hora_regreso_estimada: string;
  prioridad: "normal" | "urgente" | "prioritaria";
  estado_solicitud: EstadoSolicitud;
  fecha_solicitud: string;
  observaciones: string;
}

export interface Aprobacion {
  id_aprobacion: number;
  id_solicitud: number;
  id_administrador: number;
  decision: "aprobada" | "rechazada" | "requiere_cambios";
  fecha_decision: string;
  comentario: string;
}

export interface Salida {
  id_salida: number;
  id_solicitud: number;
  id_chofer: number;
  fecha_hora_salida_real: string;
  fecha_hora_regreso_real: string;
  kilometraje_inicial: number;
  kilometraje_final: number;
  combustible_inicial: number;
  combustible_final: number;
  estado_salida: EstadoSalida;
  observaciones: string;
}

export interface SolicitudCombustible {
  id_solicitud_combustible: number;
  id_solicitud: number;
  id_chofer: number;
  distancia_estimada_km: number;
  litros_solicitados: number;
  monto_estimado: number;
  tipo_solicitud: "normal" | "urgente";
  justificacion_urgente: string;
  estado_solicitud: "pendiente" | "aprobada" | "rechazada" | "atendida" | "cancelada";
  fecha_solicitud: string;
}

export interface PresupuestoCombustible {
  id_presupuesto: number;
  anio: number;
  mes: number;
  monto_asignado: number;
  monto_usado: number;
  monto_disponible: number;
  estado: "activo" | "cerrado";
}

export interface CargaCombustible {
  id_carga: number;
  id_solicitud_combustible: number;
  id_vehiculo: number;
  id_presupuesto: number;
  litros_cargados: number;
  costo_total: number;
  kilometraje_al_cargar: number;
  fecha_carga: string;
  observaciones: string;
}

export interface BitacoraVehiculo {
  id_bitacora: number;
  id_salida: number;
  id_vehiculo: number;
  id_usuario_registra: number;
  tipo_registro: "recepcion" | "entrega";
  fecha_registro: string;
  kilometraje: number;
  nivel_combustible: number;
  estado_limpieza: "limpio" | "regular" | "sucio";
  condiciones_fisicas: string;
  observaciones: string;
}

export interface ReporteFalla {
  id_reporte_falla: number;
  id_vehiculo: number;
  id_usuario_reporta: number;
  id_salida: number;
  titulo: string;
  descripcion: string;
  nivel_urgencia: "bajo" | "medio" | "alto" | "critico";
  estado_reporte: "pendiente" | "en_proceso" | "atendido" | "cerrado";
  fecha_reporte: string;
}

export interface Evidencia {
  id_evidencia: number;
  id_bitacora: number | null;
  id_reporte_falla: number | null;
  tipo_evidencia: "foto" | "documento" | "video";
  url_archivo: string;
  descripcion: string;
  fecha_subida: string;
}

export interface Mantenimiento {
  id_mantenimiento: number;
  id_vehiculo: number;
  id_usuario_registra: number;
  tipo_mantenimiento: "preventivo" | "correctivo";
  descripcion: string;
  kilometraje_servicio: number;
  fecha_servicio: string;
  proxima_fecha_servicio: string;
  proximo_kilometraje_servicio: number;
  costo: number;
  estado: "programado" | "realizado" | "cancelado";
}

export interface EventoCalendario {
  id_evento_calendario: number;
  id_solicitud: number | null;
  id_vehiculo: number;
  id_usuario_creador: number;
  titulo: string;
  descripcion: string;
  fecha_inicio: string;
  fecha_fin: string;
  tipo_evento: "apartado" | "salida" | "mantenimiento" | "bloqueo" | "evento_institucional";
  estado_evento: "activo" | "cancelado" | "finalizado" | "modificado";
  color_evento: string;
  visible_para_solicitante: boolean;
  visible_para_chofer: boolean;
  visible_para_administrador: boolean;
}

export interface BloqueoCalendario {
  id_bloqueo: number;
  id_vehiculo: number;
  id_usuario_registra: number;
  motivo_bloqueo: string;
  fecha_inicio: string;
  fecha_fin: string;
  tipo_bloqueo: "mantenimiento" | "fuera_servicio" | "reservado_admin";
  estado_bloqueo: "activo" | "cancelado" | "finalizado";
}

export interface Notificacion {
  id_notificacion: number;
  id_usuario: number;
  id_solicitud: number | null;
  titulo: string;
  mensaje: string;
  tipo_notificacion: "aprobacion" | "rechazo" | "recordatorio" | "alerta" | "cambio";
  estado_lectura: "leida" | "no_leida";
  fecha_envio: string;
}

export interface ReporteAdministrativo {
  id_reporte: number;
  id_administrador: number;
  tipo_reporte: "uso_vehiculos" | "combustible" | "fallas" | "mantenimiento" | "salidas";
  fecha_inicio: string;
  fecha_fin: string;
  fecha_generacion: string;
  descripcion: string;
}

export interface SistemaVehicularDB {
  roles: Rol[];
  usuarios: Usuario[];
  vehiculos: Vehiculo[];
  solicitudes_vehiculo: SolicitudVehiculo[];
  aprobaciones: Aprobacion[];
  salidas: Salida[];
  solicitudes_combustible: SolicitudCombustible[];
  presupuesto_combustible: PresupuestoCombustible[];
  cargas_combustible: CargaCombustible[];
  bitacora_vehiculo: BitacoraVehiculo[];
  reportes_fallas: ReporteFalla[];
  evidencias: Evidencia[];
  mantenimientos: Mantenimiento[];
  calendario_agenda: EventoCalendario[];
  bloqueos_calendario: BloqueoCalendario[];
  notificaciones: Notificacion[];
  reportes_administrativos: ReporteAdministrativo[];
}
