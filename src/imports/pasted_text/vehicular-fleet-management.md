Diseña una interfaz web completa, moderna, profesional y responsiva para un Sistema de Gestión de Flota Vehicular y Combustible del Tecnológico Superior de Jalisco, Unidad El Grullo.

El sistema debe tener diseño de nivel senior, limpio, institucional, elegante y fácil de usar. Debe funcionar correctamente en escritorio, tablet y celular desde navegador web. Usa buenas prácticas de UI/UX, componentes reutilizables, jerarquía visual clara, espacios bien distribuidos, tipografía moderna, tarjetas limpias, iconografía consistente y una paleta profesional basada en azul institucional, blanco, gris claro y acentos en verde, naranja y rojo para estados.

El sistema debe estar pensado para tres roles principales:

Administrador: puede visualizar, aprobar, modificar, cancelar, bloquear vehículos, gestionar combustible, mantenimiento, usuarios, reportes y agenda.

Chofer: puede visualizar sus salidas asignadas, registrar entrega y recepción del vehículo, reportar fallas, solicitar combustible y consultar la agenda.

Solicitante: puede consultar disponibilidad de vehículos, crear solicitudes de vehículo y revisar el estado de sus solicitudes.

La interfaz debe estar relacionada con una base de datos relacional que contiene las siguientes entidades: usuarios, roles, vehículos, solicitudes de vehículo, aprobaciones, salidas, solicitudes de combustible, cargas de combustible, presupuesto de combustible, bitácora de vehículo, reportes de fallas, evidencias, mantenimientos, alertas de mantenimiento, calendario/agenda, permisos de calendario, bloqueos de calendario, notificaciones y reportes administrativos.

Crear una estructura general con:

1. Layout principal

Diseñar un layout web con:

Barra superior fija con logotipo institucional, nombre del sistema, buscador global, botón de notificaciones, perfil del usuario y rol actual.

Sidebar lateral izquierdo con navegación clara, íconos modernos y estados activos. El menú debe incluir:

Inicio / Dashboard
Agenda
Vehículos
Solicitudes
Viajes / Salidas
Combustible
Bitácora
Fallas
Mantenimiento
Presupuesto
Reportes
Usuarios
Configuración

El sidebar debe poder colapsarse en escritorio y convertirse en menú hamburguesa en móvil.

2. Dashboard de administrador

Crear un dashboard principal para administrador con una vista general de toda la operación.

Debe incluir tarjetas de indicadores:

Vehículos disponibles
Vehículos en uso
Solicitudes pendientes
Solicitudes urgentes
Presupuesto disponible de combustible
Fallas pendientes
Mantenimientos próximos
Salidas programadas del día

Agregar una sección de agenda/calendario resumido con próximos viajes, mostrando hora, vehículo, placas, destino, solicitante, chofer y estado.

Agregar una sección de alertas con:

Alertas de mantenimiento por kilometraje o fecha
Alertas de combustible bajo
Solicitudes urgentes de combustible
Vehículos fuera de servicio
Fallas críticas pendientes

Agregar una tabla de “Solicitudes recientes” con columnas:

Folio
Solicitante
Vehículo
Destino
Fecha de salida
Prioridad
Estado
Acciones

Las acciones deben incluir ver detalle, aprobar, rechazar o modificar.

3. Módulo Agenda

Diseñar una pantalla de agenda tipo calendario como vista central del sistema.

Debe permitir visualizar eventos por día, semana y mes.

Los eventos deben distinguirse por color:

Azul: vehículo apartado
Verde: salida aprobada
Naranja: mantenimiento
Rojo: vehículo bloqueado o fuera de servicio
Morado: evento institucional

Cada evento debe mostrar vehículo, placas, horario, destino y estado.

La agenda debe funcionar por rol:

Solicitante: solo puede visualizar disponibilidad y crear solicitud.
Chofer: puede visualizar agenda y salidas asignadas.
Administrador: puede crear, modificar, cancelar, aprobar eventos y bloquear unidades.

Agregar filtros por vehículo, estado, fecha, tipo de evento, chofer y solicitante.

4. Módulo Vehículos

Diseñar una pantalla de gestión de vehículos con tarjetas o tabla.

Cada vehículo debe mostrar:

Placas
Marca
Modelo
Año
Tipo
Capacidad
Estado actual
Kilometraje actual
Nivel de combustible
Último mantenimiento
Próximo mantenimiento

Usar etiquetas visuales para estados:

Disponible
Apartado
En uso
En mantenimiento
Fuera de servicio

Agregar botón para ver detalle del vehículo.

El detalle del vehículo debe mostrar historial de salidas, cargas de combustible, fallas reportadas, mantenimientos y bitácoras.

5. Módulo Solicitudes

Diseñar pantalla para solicitudes de vehículo.

Debe tener formulario para crear solicitud con:

Solicitante
Vehículo
Destino
Motivo de salida
Tipo de salida
Fecha y hora de salida
Fecha y hora estimada de regreso
Prioridad
Observaciones

Agregar validación visual para evitar empalmes de horario.

También diseñar vista de administrador con solicitudes pendientes, aprobadas, rechazadas, canceladas y modificadas.

6. Módulo Viajes / Salidas

Diseñar pantalla para controlar salidas reales.

Debe mostrar:

Solicitud relacionada
Chofer asignado
Vehículo
Fecha y hora real de salida
Fecha y hora real de regreso
Kilometraje inicial
Kilometraje final
Combustible inicial
Combustible final
Estado de salida
Observaciones

Agregar acciones para iniciar salida, finalizar salida y ver bitácora.

7. Módulo Combustible

Diseñar módulo para solicitudes y control de combustible.

Debe incluir formulario para solicitar combustible con:

Salida relacionada
Chofer
Distancia estimada
Litros solicitados
Monto estimado
Tipo de solicitud: normal o urgente
Justificación urgente
Estado

Agregar panel de presupuesto con:

Presupuesto asignado
Monto usado
Monto disponible
Cargas realizadas
Consumo por vehículo

Diseñar tabla de cargas de combustible con litros cargados, costo total, vehículo, fecha, kilometraje y observaciones.

8. Módulo Bitácora

Diseñar pantalla para registrar recepción y entrega del vehículo.

Debe incluir:

Tipo de registro: recepción o entrega
Vehículo
Salida relacionada
Kilometraje
Nivel de combustible
Estado de limpieza
Condiciones físicas
Observaciones
Carga de evidencias fotográficas

El diseño debe permitir subir varias fotos del vehículo: frente, laterales, interior, tablero, nivel de combustible y daños visibles.

9. Módulo Fallas

Diseñar módulo para reportar fallas.

Formulario con:

Vehículo
Usuario que reporta
Salida relacionada
Título de falla
Descripción
Nivel de urgencia
Estado del reporte
Evidencias fotográficas

Vista de administrador con tablero Kanban o tabla por estados:

Pendiente
En proceso
Atendido
Cerrado

10. Módulo Mantenimiento

Diseñar módulo para mantenimientos preventivos y correctivos.

Debe mostrar:

Vehículo
Tipo de mantenimiento
Descripción
Kilometraje del servicio
Fecha de servicio
Próxima fecha de servicio
Próximo kilometraje
Costo
Estado

Agregar alertas visuales cuando un vehículo esté próximo a mantenimiento.

11. Módulo Usuarios y Roles

Diseñar pantalla para administrar usuarios.

Debe mostrar:

Nombre
Correo
Teléfono
Departamento
Rol
Estado

Roles disponibles:

Administrador
Chofer
Solicitante

Agregar vista para permisos del calendario, donde se indique qué rol puede visualizar, crear, modificar, cancelar y aprobar eventos.

12. Módulo Reportes

Diseñar pantalla de reportes administrativos con filtros por fecha, vehículo, usuario, estado y tipo de reporte.

Reportes sugeridos:

Uso de vehículos
Consumo de combustible
Solicitudes aprobadas y rechazadas
Fallas reportadas
Mantenimientos realizados
Presupuesto usado
Salidas por departamento

Agregar gráficos modernos: barras, líneas y tarjetas resumen.

13. Buenas prácticas de diseño y programación

El diseño debe estar preparado para implementarse como sistema web real. Organizar las pantallas usando componentes reutilizables:

Header
Sidebar
DashboardCard
DataTable
StatusBadge
CalendarView
VehicleCard
RequestForm
FuelForm
MaintenanceAlert
NotificationDropdown
ModalDetalle
ConfirmDialog
FileUploader
FilterBar

Documentar visualmente los componentes y nombrarlos correctamente para que puedan modificarse manualmente después. Usar nombres claros en español. Mantener consistencia en botones, formularios, tablas, tarjetas, modales, colores, estados y espaciados.

Crear variantes de componentes para estados:

Pendiente
Aprobado
Rechazado
Cancelado
En curso
Finalizado
Urgente
Disponible
En uso
Mantenimiento
Fuera de servicio

14. Responsive design

Crear versión desktop y versión móvil.

En móvil:

El sidebar debe convertirse en menú hamburguesa.
Las tarjetas del dashboard deben apilarse.
Las tablas deben convertirse en cards.
La agenda debe tener vista diaria y semanal simplificada.
Los formularios deben ocupar una sola columna.
Los botones principales deben ser grandes y fáciles de tocar.

15. Estilo visual

Usar diseño moderno tipo SaaS institucional.

Debe verse limpio, confiable y profesional, no recargado. Usar fondos claros, tarjetas blancas con sombra suave, bordes redondeados, buen contraste, íconos elegantes, microinteracciones sutiles y estados visuales claros.

Paleta sugerida:

Azul institucional para navegación y botones principales.
Verde para aprobado, disponible o correcto.
Naranja para advertencias, urgencias o mantenimiento próximo.
Rojo para fallas críticas, rechazos o fuera de servicio.
Gris para estados neutrales.

La interfaz debe transmitir orden, control, trazabilidad, eficiencia y confianza institucional.

Versión corta del prompt, por si Figma no acepta mucho texto

Diseña una interfaz web responsiva y moderna para un Sistema de Gestión de Flota Vehicular y Combustible. Debe incluir dashboard, sidebar, agenda calendario, vehículos, solicitudes, salidas, combustible, bitácora, fallas, mantenimiento, usuarios, reportes y configuración.

El sistema tendrá tres roles: solicitante, chofer y administrador. El solicitante puede consultar disponibilidad y crear solicitudes; el chofer puede visualizar salidas, registrar entrega/recepción, reportar fallas y solicitar combustible; el administrador puede aprobar, modificar, cancelar, bloquear vehículos, gestionar agenda, usuarios, combustible, mantenimiento y reportes.

Crear un diseño profesional tipo SaaS institucional, con sidebar lateral, barra superior, tarjetas de indicadores, tablas, filtros, formularios, modales, badges de estado, calendario por día/semana/mes y versión móvil adaptable. Usar componentes reutilizables y bien nombrados: Header, Sidebar, DashboardCard, DataTable, StatusBadge, CalendarView, VehicleCard, RequestForm, FuelForm, MaintenanceAlert, NotificationDropdown, ModalDetalle, ConfirmDialog, FileUploader y FilterBar.

Basar la interfaz en estas entidades: usuarios, roles, vehículos, solicitudes de vehículo, aprobaciones, salidas, solicitudes de combustible, cargas de combustible, presupuesto, bitácora, reportes de fallas, evidencias, mantenimientos, alertas, calendario, permisos, bloqueos, notificaciones y reportes administrativos.

El diseño debe ser limpio, elegante, responsivo, fácil de modificar manualmente, con buenas prácticas de UI/UX, colores institucionales, iconografía moderna, tarjetas blancas, bordes redondeados, sombras suaves y estados visuales claros: disponible, apartado, en uso, mantenimiento, fuera de servicio, pendiente, aprobado, rechazado, urgente y finalizado.