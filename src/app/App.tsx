import { useState } from "react";
import {
  LayoutDashboard, CalendarDays, Truck, ClipboardList, Navigation,
  Fuel, BookOpen, AlertTriangle, Wrench, DollarSign, BarChart2,
  Users, Settings, Bell, Search, ChevronLeft, ChevronRight,
  Menu, X, LogOut, CheckCircle, XCircle, Clock, Zap,
  Eye, ThumbsUp, ThumbsDown, Edit2, Plus, Filter, Download,
  ChevronDown, ChevronUp, Car, MapPin, User, Phone, Mail,
  Calendar, TrendingUp, Activity, Package, Shield, AlertCircle,
  FileText, Camera, Upload, MoreVertical, ArrowUpRight, Gauge,
  RefreshCw
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend
} from "recharts";

// ─── Types ────────────────────────────────────────────────────────────────────

type Rol = "Administrador" | "Chofer" | "Solicitante";
type EstadoVehiculo = "Disponible" | "Apartado" | "En uso" | "En mantenimiento" | "Fuera de servicio";
type EstadoSolicitud = "Pendiente" | "Aprobado" | "Rechazado" | "Cancelado" | "En curso" | "Finalizado" | "Urgente";
type Modulo =
  | "dashboard" | "agenda" | "vehiculos" | "solicitudes" | "viajes"
  | "combustible" | "bitacora" | "fallas" | "mantenimiento"
  | "presupuesto" | "reportes" | "usuarios" | "configuracion";

// ─── Mock Data ────────────────────────────────────────────────────────────────

const vehiculos = [
  { id: 1, placas: "JAL-123-A", marca: "Toyota", modelo: "Hilux", año: 2022, tipo: "Camioneta", capacidad: "5 pasajeros", estado: "Disponible" as EstadoVehiculo, km: 48200, combustible: 75, ultimoMant: "2025-11-10", proximoMant: "2026-05-10", depto: "Logística" },
  { id: 2, placas: "JAL-456-B", marca: "Nissan", modelo: "Urvan", año: 2021, tipo: "Van", capacidad: "12 pasajeros", estado: "En uso" as EstadoVehiculo, km: 92450, combustible: 40, ultimoMant: "2025-09-18", proximoMant: "2026-03-18", depto: "Docencia" },
  { id: 3, placas: "JAL-789-C", marca: "Ford", modelo: "Transit", año: 2023, tipo: "Van", capacidad: "15 pasajeros", estado: "Apartado" as EstadoVehiculo, km: 21300, combustible: 90, ultimoMant: "2025-12-01", proximoMant: "2026-06-01", depto: "Directivo" },
  { id: 4, placas: "JAL-012-D", marca: "Chevrolet", modelo: "Suburban", año: 2020, tipo: "SUV", capacidad: "8 pasajeros", estado: "En mantenimiento" as EstadoVehiculo, km: 134700, combustible: 20, ultimoMant: "2026-01-05", proximoMant: "2026-07-05", depto: "Rectoría" },
  { id: 5, placas: "JAL-345-E", marca: "Volkswagen", modelo: "Crafter", año: 2019, tipo: "Autobús", capacidad: "20 pasajeros", estado: "Fuera de servicio" as EstadoVehiculo, km: 210000, combustible: 10, ultimoMant: "2025-07-22", proximoMant: "2026-01-22", depto: "Logística" },
  { id: 6, placas: "JAL-678-F", marca: "Toyota", modelo: "Prius", año: 2023, tipo: "Sedán", capacidad: "4 pasajeros", estado: "Disponible" as EstadoVehiculo, km: 15800, combustible: 85, ultimoMant: "2026-02-14", proximoMant: "2026-08-14", depto: "Administrativo" },
];

const solicitudes = [
  { id: "SOL-001", folio: "SOL-001", solicitante: "Lic. María González", vehiculo: "Toyota Hilux", placas: "JAL-123-A", destino: "Guadalajara, Jal.", motivo: "Reunión de trabajo", fecha: "2026-05-22", hora: "08:00", regreso: "2026-05-22 18:00", prioridad: "Normal" as EstadoSolicitud, estado: "Pendiente" as EstadoSolicitud },
  { id: "SOL-002", folio: "SOL-002", solicitante: "Ing. Carlos Mendoza", vehiculo: "Ford Transit", placas: "JAL-789-C", destino: "Autlán de Navarro", motivo: "Visita académica", fecha: "2026-05-23", hora: "07:00", regreso: "2026-05-23 19:00", prioridad: "Urgente" as EstadoSolicitud, estado: "Aprobado" as EstadoSolicitud },
  { id: "SOL-003", folio: "SOL-003", solicitante: "Mtra. Ana Pérez", vehiculo: "Nissan Urvan", placas: "JAL-456-B", destino: "Puerto Vallarta", motivo: "Congreso educativo", fecha: "2026-05-24", hora: "06:30", regreso: "2026-05-25 20:00", prioridad: "Normal" as EstadoSolicitud, estado: "En curso" as EstadoSolicitud },
  { id: "SOL-004", folio: "SOL-004", solicitante: "Dr. Roberto Silva", vehiculo: "Toyota Prius", placas: "JAL-678-F", destino: "Sayula, Jal.", motivo: "Supervisión de proyecto", fecha: "2026-05-25", hora: "09:00", regreso: "2026-05-25 15:00", prioridad: "Normal" as EstadoSolicitud, estado: "Rechazado" as EstadoSolicitud },
  { id: "SOL-005", folio: "SOL-005", solicitante: "Lic. Jorge Ramírez", vehiculo: "Chevrolet Suburban", placas: "JAL-012-D", destino: "Colima, Col.", motivo: "Gestión institucional", fecha: "2026-05-26", hora: "08:00", regreso: "2026-05-26 17:00", prioridad: "Urgente" as EstadoSolicitud, estado: "Pendiente" as EstadoSolicitud },
];

const usuarios = [
  { id: 1, nombre: "Mtro. Alejandro Vega", correo: "a.vega@tsjalisco.edu.mx", telefono: "341-123-4567", departamento: "Dirección General", rol: "Administrador" as Rol, estado: "Activo" },
  { id: 2, nombre: "Lic. María González", correo: "m.gonzalez@tsjalisco.edu.mx", telefono: "341-234-5678", departamento: "Vinculación", rol: "Solicitante" as Rol, estado: "Activo" },
  { id: 3, nombre: "Ing. Luis Torres", correo: "l.torres@tsjalisco.edu.mx", telefono: "341-345-6789", departamento: "Transporte", rol: "Chofer" as Rol, estado: "Activo" },
  { id: 4, nombre: "Mtra. Ana Pérez", correo: "a.perez@tsjalisco.edu.mx", telefono: "341-456-7890", departamento: "Docencia", rol: "Solicitante" as Rol, estado: "Activo" },
  { id: 5, nombre: "Sr. Miguel Ramos", correo: "m.ramos@tsjalisco.edu.mx", telefono: "341-567-8901", departamento: "Transporte", rol: "Chofer" as Rol, estado: "Inactivo" },
];

const fallas = [
  { id: 1, vehiculo: "Toyota Hilux (JAL-123-A)", titulo: "Falla en frenos traseros", descripcion: "Se detecta vibración al frenar a alta velocidad.", urgencia: "Alta", estado: "Pendiente", fecha: "2026-05-20", reporter: "Ing. Luis Torres" },
  { id: 2, vehiculo: "Nissan Urvan (JAL-456-B)", titulo: "Luz de motor encendida", descripcion: "Sensor O2 posiblemente dañado. Requiere diagnóstico.", urgencia: "Media", estado: "En proceso", fecha: "2026-05-18", reporter: "Sr. Miguel Ramos" },
  { id: 3, vehiculo: "VW Crafter (JAL-345-E)", titulo: "Pérdida de potencia", descripcion: "Motor no alcanza RPM máximas esperadas.", urgencia: "Alta", estado: "Atendido", fecha: "2026-05-12", reporter: "Ing. Luis Torres" },
  { id: 4, vehiculo: "Chevrolet Suburban (JAL-012-D)", titulo: "Aceite de transmisión bajo", descripcion: "Nivel bajo detectado en inspección rutinaria.", urgencia: "Baja", estado: "Cerrado", fecha: "2026-05-08", reporter: "Sr. Miguel Ramos" },
];

const mantenimientos = [
  { id: 1, vehiculo: "Toyota Hilux (JAL-123-A)", tipo: "Preventivo", descripcion: "Cambio de aceite y filtros", kmServicio: 50000, fecha: "2026-06-10", proximaFecha: "2026-12-10", proximoKm: 60000, costo: 1850, estado: "Programado" },
  { id: 2, vehiculo: "Nissan Urvan (JAL-456-B)", tipo: "Correctivo", descripcion: "Reparación de suspensión delantera", kmServicio: 92450, fecha: "2026-05-28", proximaFecha: "2026-11-28", proximoKm: 102450, costo: 4200, estado: "En proceso" },
  { id: 3, vehiculo: "VW Crafter (JAL-345-E)", tipo: "Preventivo", descripcion: "Afinación mayor completa", kmServicio: 210000, fecha: "2026-05-15", proximaFecha: "2027-05-15", proximoKm: 230000, costo: 7500, estado: "Completado" },
  { id: 4, vehiculo: "Ford Transit (JAL-789-C)", tipo: "Preventivo", descripcion: "Revisión de frenos y balatas", kmServicio: 30000, fecha: "2026-07-01", proximaFecha: "2027-01-01", proximoKm: 40000, costo: 2100, estado: "Programado" },
];

const cargas = [
  { id: 1, vehiculo: "Toyota Hilux", placas: "JAL-123-A", litros: 60, costo: 1260, fecha: "2026-05-20", km: 48100, chofer: "Ing. Luis Torres", observaciones: "Carga completa en viaje a GDL" },
  { id: 2, vehiculo: "Nissan Urvan", placas: "JAL-456-B", litros: 80, costo: 1680, fecha: "2026-05-19", km: 92300, chofer: "Sr. Miguel Ramos", observaciones: "Viaje Puerto Vallarta" },
  { id: 3, vehiculo: "Ford Transit", placas: "JAL-789-C", litros: 70, costo: 1470, fecha: "2026-05-17", km: 21200, chofer: "Ing. Luis Torres", observaciones: "Viaje Autlán" },
];

const dataConsumo = [
  { mes: "Ene", litros: 340, costo: 7140 },
  { mes: "Feb", litros: 280, costo: 5880 },
  { mes: "Mar", litros: 420, costo: 8820 },
  { mes: "Abr", litros: 390, costo: 8190 },
  { mes: "May", litros: 210, costo: 4410 },
];

const dataUsoVehiculos = [
  { vehiculo: "Hilux", salidas: 12 },
  { vehiculo: "Urvan", salidas: 18 },
  { vehiculo: "Transit", salidas: 8 },
  { vehiculo: "Suburban", salidas: 6 },
  { vehiculo: "Crafter", salidas: 3 },
  { vehiculo: "Prius", salidas: 14 },
];

const dataPorDepto = [
  { name: "Docencia", value: 35 },
  { name: "Directivo", value: 20 },
  { name: "Vinculación", value: 25 },
  { name: "Administrativo", value: 15 },
  { name: "Rectoría", value: 5 },
];

const COLORES_PIE = ["#1b4f91", "#16a34a", "#ea580c", "#7c3aed", "#64748b"];

const agendaEventos = [
  { id: 1, titulo: "Salida GDL - Reunión", vehiculo: "Toyota Hilux", placas: "JAL-123-A", hora: "08:00", destino: "Guadalajara", estado: "Aprobado", color: "bg-green-100 border-green-400 text-green-800", dia: 22 },
  { id: 2, titulo: "Mantenimiento Urvan", vehiculo: "Nissan Urvan", placas: "JAL-456-B", hora: "09:00", destino: "Taller Central", estado: "Mantenimiento", color: "bg-orange-100 border-orange-400 text-orange-800", dia: 22 },
  { id: 3, titulo: "Visita Académica Autlán", vehiculo: "Ford Transit", placas: "JAL-789-C", hora: "07:00", destino: "Autlán de Navarro", estado: "Aprobado", color: "bg-green-100 border-green-400 text-green-800", dia: 23 },
  { id: 4, titulo: "Bloqueo por revisión", vehiculo: "VW Crafter", placas: "JAL-345-E", hora: "—", destino: "—", estado: "Bloqueado", color: "bg-red-100 border-red-400 text-red-800", dia: 24 },
  { id: 5, titulo: "Congreso Puerto Vallarta", vehiculo: "Nissan Urvan", placas: "JAL-456-B", hora: "06:30", destino: "Puerto Vallarta", estado: "En curso", color: "bg-blue-100 border-blue-400 text-blue-800", dia: 24 },
];

// ─── Shared Components ────────────────────────────────────────────────────────

const estadoVehiculoConfig: Record<EstadoVehiculo, { bg: string; text: string; dot: string }> = {
  "Disponible":       { bg: "bg-emerald-50",  text: "text-emerald-700",  dot: "bg-emerald-500" },
  "Apartado":         { bg: "bg-blue-50",     text: "text-blue-700",     dot: "bg-blue-500" },
  "En uso":           { bg: "bg-indigo-50",   text: "text-indigo-700",   dot: "bg-indigo-500" },
  "En mantenimiento": { bg: "bg-amber-50",    text: "text-amber-700",    dot: "bg-amber-500" },
  "Fuera de servicio":{ bg: "bg-red-50",      text: "text-red-700",      dot: "bg-red-500" },
};

const estadoSolConfig: Record<string, { bg: string; text: string }> = {
  "Pendiente":   { bg: "bg-yellow-50",  text: "text-yellow-700" },
  "Aprobado":    { bg: "bg-emerald-50", text: "text-emerald-700" },
  "Rechazado":   { bg: "bg-red-50",     text: "text-red-700" },
  "Cancelado":   { bg: "bg-gray-100",   text: "text-gray-600" },
  "En curso":    { bg: "bg-blue-50",    text: "text-blue-700" },
  "Finalizado":  { bg: "bg-slate-100",  text: "text-slate-600" },
  "Urgente":     { bg: "bg-rose-50",    text: "text-rose-700" },
  "Normal":      { bg: "bg-gray-50",    text: "text-gray-600" },
};

function StatusBadge({ estado, size = "sm" }: { estado: string; size?: "sm" | "md" }) {
  const cfg = estadoSolConfig[estado] ?? { bg: "bg-gray-100", text: "text-gray-600" };
  const pad = size === "md" ? "px-3 py-1 text-sm" : "px-2 py-0.5 text-xs";
  return (
    <span className={`inline-flex items-center rounded-full font-medium ${pad} ${cfg.bg} ${cfg.text}`}>
      {estado}
    </span>
  );
}

function VehicleStatusBadge({ estado }: { estado: EstadoVehiculo }) {
  const cfg = estadoVehiculoConfig[estado];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${cfg.bg} ${cfg.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {estado}
    </span>
  );
}

function DashboardCard({ label, value, sub, icon: Icon, color }: {
  label: string; value: string | number; sub?: string;
  icon: React.ElementType; color: string;
}) {
  return (
    <div className="bg-card rounded-xl border border-border p-5 flex items-start gap-4 hover:shadow-md transition-shadow">
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide truncate">{label}</p>
        <p className="text-2xl font-bold mt-0.5" style={{ fontFamily: "var(--font-family-display)" }}>{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

function PageHeader({ title, sub, actions }: { title: string; sub?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-xl font-semibold" style={{ fontFamily: "var(--font-family-display)" }}>{title}</h1>
        {sub && <p className="text-sm text-muted-foreground mt-0.5">{sub}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

function Btn({ children, variant = "primary", size = "md", onClick, className = "" }: {
  children: React.ReactNode; variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md"; onClick?: () => void; className?: string;
}) {
  const base = "inline-flex items-center gap-1.5 rounded-lg font-medium transition-all focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1";
  const sizes = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2 text-sm" };
  const variants = {
    primary: "bg-primary text-primary-foreground hover:bg-primary/90",
    secondary: "bg-secondary text-secondary-foreground border border-border hover:bg-muted",
    ghost: "text-muted-foreground hover:bg-muted hover:text-foreground",
    danger: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
  };
  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} onClick={onClick}>
      {children}
    </button>
  );
}

function FilterBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-4 p-3 bg-card border border-border rounded-xl">
      <Filter className="w-4 h-4 text-muted-foreground flex-shrink-0" />
      {children}
    </div>
  );
}

function Select({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <select className={`text-sm border border-border rounded-lg px-3 py-1.5 bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring ${className}`}>
      {children}
    </select>
  );
}

function Input({ placeholder, className = "", type = "text" }: { placeholder?: string; className?: string; type?: string }) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      className={`text-sm border border-border rounded-lg px-3 py-1.5 bg-input-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring ${className}`}
    />
  );
}

function DataTable({ columns, rows }: { columns: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40">
            {columns.map((col) => (
              <th key={col} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-3 text-foreground whitespace-nowrap">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AlertaItem({ tipo, msg, nivel }: { tipo: string; msg: string; nivel: "alto" | "medio" | "bajo" }) {
  const colors = {
    alto: "border-l-red-500 bg-red-50 text-red-800",
    medio: "border-l-amber-500 bg-amber-50 text-amber-800",
    bajo: "border-l-blue-500 bg-blue-50 text-blue-800",
  };
  const icons = { alto: AlertCircle, medio: AlertTriangle, bajo: Bell };
  const Icon = icons[nivel];
  return (
    <div className={`flex items-start gap-3 p-3 rounded-r-lg border-l-4 ${colors[nivel]}`}>
      <Icon className="w-4 h-4 mt-0.5 flex-shrink-0" />
      <div className="min-w-0">
        <p className="text-xs font-semibold">{tipo}</p>
        <p className="text-xs mt-0.5 opacity-80">{msg}</p>
      </div>
    </div>
  );
}

// ─── Módulo Dashboard ─────────────────────────────────────────────────────────

function ModuloDashboard() {
  return (
    <div>
      <PageHeader
        title="Dashboard Operativo"
        sub="Tecnológico Superior de Jalisco — Unidad El Grullo"
        actions={
          <Btn variant="secondary" size="sm">
            <RefreshCw className="w-3.5 h-3.5" /> Actualizar
          </Btn>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <DashboardCard label="Vehículos disponibles" value={2} sub="de 6 en flota" icon={CheckCircle} color="bg-emerald-100 text-emerald-700" />
        <DashboardCard label="Vehículos en uso" value={1} sub="Salidas activas" icon={Navigation} color="bg-blue-100 text-blue-700" />
        <DashboardCard label="Solicitudes pendientes" value={3} sub="Requieren atención" icon={ClipboardList} color="bg-yellow-100 text-yellow-700" />
        <DashboardCard label="Solicitudes urgentes" value={2} sub="Alta prioridad" icon={Zap} color="bg-rose-100 text-rose-700" />
        <DashboardCard label="Presupuesto combustible" value="$48,320" sub="Disponible este mes" icon={DollarSign} color="bg-teal-100 text-teal-700" />
        <DashboardCard label="Fallas pendientes" value={1} sub="Sin atender" icon={AlertTriangle} color="bg-orange-100 text-orange-700" />
        <DashboardCard label="Mantenimientos próximos" value={2} sub="Próximos 30 días" icon={Wrench} color="bg-purple-100 text-purple-700" />
        <DashboardCard label="Salidas programadas hoy" value={2} sub="22 de mayo 2026" icon={CalendarDays} color="bg-indigo-100 text-indigo-700" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        {/* Alertas */}
        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-500" /> Alertas del sistema
          </h3>
          <div className="flex flex-col gap-2">
            <AlertaItem tipo="Mantenimiento próximo" msg="Toyota Hilux — km 50,000 en 1,800 km" nivel="medio" />
            <AlertaItem tipo="Falla crítica" msg="Frenos traseros Hilux — sin atender" nivel="alto" />
            <AlertaItem tipo="Combustible bajo" msg="Chevrolet Suburban — nivel 20%" nivel="alto" />
            <AlertaItem tipo="Solicitud urgente" msg="SOL-005 pendiente de aprobación" nivel="medio" />
            <AlertaItem tipo="Vehículo fuera de servicio" msg="VW Crafter — sin fecha de reintegro" nivel="alto" />
          </div>
        </div>

        {/* Agenda del día */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-4">
          <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-primary" /> Agenda — Próximos eventos
          </h3>
          <div className="flex flex-col gap-2">
            {agendaEventos.slice(0, 4).map((ev) => (
              <div key={ev.id} className={`flex items-center gap-3 p-3 rounded-lg border-l-4 ${ev.color}`}>
                <div className="text-xs font-semibold w-10 flex-shrink-0">{ev.hora}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate">{ev.titulo}</p>
                  <p className="text-xs opacity-75 truncate">{ev.vehiculo} · {ev.placas} · {ev.destino}</p>
                </div>
                <StatusBadge estado={ev.estado} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Solicitudes recientes */}
      <div className="bg-card border border-border rounded-xl p-4">
        <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
          <ClipboardList className="w-4 h-4 text-primary" /> Solicitudes recientes
        </h3>
        <DataTable
          columns={["Folio", "Solicitante", "Vehículo", "Destino", "Fecha", "Prioridad", "Estado", "Acciones"]}
          rows={solicitudes.map((s) => [
            <span className="font-mono text-xs text-primary font-semibold">{s.folio}</span>,
            s.solicitante,
            <span>{s.vehiculo} <span className="text-muted-foreground text-xs">({s.placas})</span></span>,
            s.destino,
            <span className="font-mono text-xs">{s.fecha}</span>,
            <StatusBadge estado={s.prioridad} />,
            <StatusBadge estado={s.estado} />,
            <div className="flex items-center gap-1">
              <Btn variant="ghost" size="sm"><Eye className="w-3.5 h-3.5" /></Btn>
              <Btn variant="ghost" size="sm"><ThumbsUp className="w-3.5 h-3.5 text-emerald-600" /></Btn>
              <Btn variant="ghost" size="sm"><ThumbsDown className="w-3.5 h-3.5 text-red-500" /></Btn>
            </div>
          ])}
        />
      </div>
    </div>
  );
}

// ─── Módulo Agenda ────────────────────────────────────────────────────────────

function ModuloAgenda() {
  const dias = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  const semana = [19, 20, 21, 22, 23, 24, 25];

  return (
    <div>
      <PageHeader
        title="Agenda y Calendario"
        sub="Vista semanal — Mayo 2026"
        actions={
          <>
            <Btn variant="secondary" size="sm"><ChevronLeft className="w-3.5 h-3.5" /></Btn>
            <span className="text-sm font-medium px-2">19 – 25 mayo 2026</span>
            <Btn variant="secondary" size="sm"><ChevronRight className="w-3.5 h-3.5" /></Btn>
            <Btn variant="primary" size="sm"><Plus className="w-3.5 h-3.5" /> Nuevo evento</Btn>
          </>
        }
      />

      <FilterBar>
        <Select><option>Todos los vehículos</option>{vehiculos.map(v => <option key={v.id}>{v.placas}</option>)}</Select>
        <Select><option>Todos los estados</option><option>Aprobado</option><option>En curso</option><option>Bloqueado</option><option>Mantenimiento</option></Select>
        <Select><option>Todos los choferes</option><option>Ing. Luis Torres</option><option>Sr. Miguel Ramos</option></Select>
      </FilterBar>

      {/* Leyenda */}
      <div className="flex flex-wrap gap-3 mb-4 text-xs">
        {[
          { color: "bg-blue-400", label: "Apartado" },
          { color: "bg-green-500", label: "Aprobado / En curso" },
          { color: "bg-amber-400", label: "Mantenimiento" },
          { color: "bg-red-500", label: "Bloqueado" },
          { color: "bg-purple-500", label: "Evento institucional" },
        ].map((l) => (
          <span key={l.label} className="flex items-center gap-1.5 text-muted-foreground">
            <span className={`w-3 h-3 rounded-sm ${l.color}`} /> {l.label}
          </span>
        ))}
      </div>

      {/* Grilla semanal */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="grid grid-cols-7 border-b border-border">
          {dias.map((d, i) => (
            <div key={d} className={`p-3 text-center border-r border-border last:border-r-0 ${semana[i] === 22 ? "bg-primary/5" : ""}`}>
              <p className="text-xs text-muted-foreground font-medium">{d}</p>
              <p className={`text-lg font-bold mt-0.5 ${semana[i] === 22 ? "text-primary" : ""}`} style={{ fontFamily: "var(--font-family-display)" }}>
                {semana[i]}
              </p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 min-h-48">
          {semana.map((dia) => (
            <div key={dia} className={`p-2 border-r border-border last:border-r-0 flex flex-col gap-1 ${dia === 22 ? "bg-primary/5" : ""}`}>
              {agendaEventos.filter(e => e.dia === dia).map((ev) => (
                <div key={ev.id} className={`rounded border-l-2 px-1.5 py-1 text-xs cursor-pointer hover:opacity-80 transition-opacity ${ev.color}`}>
                  <p className="font-semibold truncate">{ev.hora !== "—" ? ev.hora + " " : ""}{ev.titulo}</p>
                  <p className="truncate opacity-75">{ev.placas}</p>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Módulo Vehículos ─────────────────────────────────────────────────────────

function FuelBar({ pct }: { pct: number }) {
  const color = pct > 60 ? "bg-emerald-500" : pct > 30 ? "bg-amber-400" : "bg-red-500";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-mono text-muted-foreground w-8">{pct}%</span>
    </div>
  );
}

function VehicleCard({ v }: { v: typeof vehiculos[0] }) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-bold text-sm" style={{ fontFamily: "var(--font-family-display)" }}>{v.marca} {v.modelo}</p>
          <p className="text-xs text-muted-foreground">{v.año} · {v.tipo}</p>
        </div>
        <VehicleStatusBadge estado={v.estado} />
      </div>
      <div className="flex items-center gap-2">
        <div className="bg-primary/10 text-primary rounded-lg px-2.5 py-1 text-sm font-mono font-semibold">{v.placas}</div>
        <span className="text-xs text-muted-foreground">{v.capacidad}</span>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <p className="text-muted-foreground">Kilometraje</p>
          <p className="font-semibold font-mono">{v.km.toLocaleString()} km</p>
        </div>
        <div>
          <p className="text-muted-foreground">Combustible</p>
          <FuelBar pct={v.combustible} />
        </div>
        <div>
          <p className="text-muted-foreground">Último mant.</p>
          <p className="font-medium">{v.ultimoMant}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Próximo mant.</p>
          <p className="font-medium">{v.proximoMant}</p>
        </div>
      </div>
      <div className="flex gap-2 pt-1 border-t border-border">
        <Btn variant="secondary" size="sm" className="flex-1"><Eye className="w-3.5 h-3.5" /> Ver detalle</Btn>
        <Btn variant="ghost" size="sm"><Edit2 className="w-3.5 h-3.5" /></Btn>
      </div>
    </div>
  );
}

function ModuloVehiculos() {
  return (
    <div>
      <PageHeader
        title="Gestión de Vehículos"
        sub="Flota vehicular registrada"
        actions={<Btn variant="primary" size="sm"><Plus className="w-3.5 h-3.5" /> Agregar vehículo</Btn>}
      />
      <FilterBar>
        <Select><option>Todos los estados</option>{(["Disponible","Apartado","En uso","En mantenimiento","Fuera de servicio"] as EstadoVehiculo[]).map(e => <option key={e}>{e}</option>)}</Select>
        <Select><option>Todos los tipos</option><option>Camioneta</option><option>Van</option><option>SUV</option><option>Autobús</option><option>Sedán</option></Select>
        <Input placeholder="Buscar por placa o modelo..." className="flex-1 min-w-40" />
      </FilterBar>

      {/* Resumen rápido */}
      <div className="flex flex-wrap gap-2 mb-5">
        {(["Disponible","Apartado","En uso","En mantenimiento","Fuera de servicio"] as EstadoVehiculo[]).map((e) => {
          const cnt = vehiculos.filter(v => v.estado === e).length;
          const cfg = estadoVehiculoConfig[e];
          return (
            <span key={e} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${cfg.bg} ${cfg.text}`}>
              <span className={`w-2 h-2 rounded-full ${cfg.dot}`} /> {e}: {cnt}
            </span>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {vehiculos.map((v) => <VehicleCard key={v.id} v={v} />)}
      </div>
    </div>
  );
}

// ─── Módulo Solicitudes ───────────────────────────────────────────────────────

function ModuloSolicitudes() {
  const [vista, setVista] = useState<"lista" | "form">("lista");
  return (
    <div>
      <PageHeader
        title="Solicitudes de Vehículo"
        sub="Gestión y aprobación de solicitudes"
        actions={
          <div className="flex gap-2">
            <Btn variant={vista === "lista" ? "primary" : "secondary"} size="sm" onClick={() => setVista("lista")}><ClipboardList className="w-3.5 h-3.5" /> Lista</Btn>
            <Btn variant={vista === "form" ? "primary" : "secondary"} size="sm" onClick={() => setVista("form")}><Plus className="w-3.5 h-3.5" /> Nueva solicitud</Btn>
          </div>
        }
      />

      {vista === "lista" ? (
        <>
          <FilterBar>
            <Select><option>Todos los estados</option><option>Pendiente</option><option>Aprobado</option><option>Rechazado</option><option>Cancelado</option><option>En curso</option></Select>
            <Select><option>Todas las prioridades</option><option>Normal</option><option>Urgente</option></Select>
            <Input type="date" />
            <Input placeholder="Buscar solicitante..." className="flex-1 min-w-40" />
          </FilterBar>

          {/* Stats rápidas */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
            {[
              { label: "Pendientes", val: 2, color: "text-yellow-700 bg-yellow-50" },
              { label: "Aprobadas", val: 1, color: "text-emerald-700 bg-emerald-50" },
              { label: "En curso", val: 1, color: "text-blue-700 bg-blue-50" },
              { label: "Rechazadas", val: 1, color: "text-red-700 bg-red-50" },
            ].map((s) => (
              <div key={s.label} className={`rounded-xl px-4 py-3 ${s.color}`}>
                <p className="text-2xl font-bold" style={{ fontFamily: "var(--font-family-display)" }}>{s.val}</p>
                <p className="text-xs font-medium mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          <DataTable
            columns={["Folio", "Solicitante", "Vehículo", "Destino", "Fecha salida", "Prioridad", "Estado", "Acciones"]}
            rows={solicitudes.map((s) => [
              <span className="font-mono text-xs font-semibold text-primary">{s.folio}</span>,
              <div><p className="font-medium">{s.solicitante}</p></div>,
              <div><p>{s.vehiculo}</p><p className="text-xs text-muted-foreground font-mono">{s.placas}</p></div>,
              s.destino,
              <span className="font-mono text-xs">{s.fecha} {s.hora}</span>,
              <StatusBadge estado={s.prioridad} />,
              <StatusBadge estado={s.estado} />,
              <div className="flex items-center gap-1">
                <Btn variant="ghost" size="sm"><Eye className="w-3.5 h-3.5" /></Btn>
                <Btn variant="ghost" size="sm"><Edit2 className="w-3.5 h-3.5" /></Btn>
                <Btn variant="ghost" size="sm"><ThumbsUp className="w-3.5 h-3.5 text-emerald-600" /></Btn>
                <Btn variant="ghost" size="sm"><ThumbsDown className="w-3.5 h-3.5 text-red-500" /></Btn>
              </div>
            ])}
          />
        </>
      ) : (
        <div className="bg-card border border-border rounded-xl p-6 max-w-2xl">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-primary" /> Nueva solicitud de vehículo
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: "Solicitante", type: "text", placeholder: "Nombre del solicitante" },
              { label: "Departamento", type: "text", placeholder: "Departamento" },
              { label: "Destino", type: "text", placeholder: "Ciudad / municipio de destino" },
              { label: "Motivo de salida", type: "text", placeholder: "Motivo o propósito del viaje" },
            ].map((f) => (
              <div key={f.label}>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">{f.label}</label>
                <Input placeholder={f.placeholder} className="w-full" type={f.type} />
              </div>
            ))}
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">Vehículo solicitado</label>
              <Select className="w-full">
                <option>Seleccionar vehículo...</option>
                {vehiculos.filter(v => v.estado === "Disponible").map(v => (
                  <option key={v.id}>{v.marca} {v.modelo} — {v.placas}</option>
                ))}
              </Select>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">Tipo de salida</label>
              <Select className="w-full">
                <option>Seleccionar tipo...</option>
                <option>Visita institucional</option>
                <option>Congreso / evento</option>
                <option>Gestión administrativa</option>
                <option>Visita académica</option>
                <option>Otro</option>
              </Select>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">Fecha y hora de salida</label>
              <Input type="datetime-local" className="w-full" />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">Fecha y hora de regreso estimada</label>
              <Input type="datetime-local" className="w-full" />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">Prioridad</label>
              <Select className="w-full">
                <option>Normal</option>
                <option>Urgente</option>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">Observaciones</label>
              <textarea className="w-full text-sm border border-border rounded-lg px-3 py-2 bg-input-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none" rows={3} placeholder="Información adicional..." />
            </div>
          </div>
          <div className="flex gap-2 mt-5 pt-4 border-t border-border">
            <Btn variant="primary">Enviar solicitud</Btn>
            <Btn variant="secondary" onClick={() => setVista("lista")}>Cancelar</Btn>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Módulo Viajes ────────────────────────────────────────────────────────────

function ModuloViajes() {
  const viajes = [
    { id: "SAL-001", solicitud: "SOL-003", chofer: "Ing. Luis Torres", vehiculo: "Nissan Urvan", placas: "JAL-456-B", salida: "2026-05-24 06:30", regreso: "—", kmInicial: 92000, kmFinal: "—", combInicial: "80%", combFinal: "—", estado: "En curso" },
    { id: "SAL-002", solicitud: "SOL-002", chofer: "Sr. Miguel Ramos", vehiculo: "Ford Transit", placas: "JAL-789-C", salida: "2026-05-23 07:00", regreso: "2026-05-23 20:15", kmInicial: 21100, kmFinal: 21380, combInicial: "90%", combFinal: "55%", estado: "Finalizado" },
  ];

  return (
    <div>
      <PageHeader title="Viajes y Salidas" sub="Control de salidas reales de vehículos" />
      <FilterBar>
        <Select><option>Todos los estados</option><option>En curso</option><option>Finalizado</option><option>Cancelado</option></Select>
        <Input type="date" />
        <Select><option>Todos los choferes</option><option>Ing. Luis Torres</option><option>Sr. Miguel Ramos</option></Select>
      </FilterBar>
      <DataTable
        columns={["Folio", "Solicitud", "Chofer", "Vehículo", "Salida", "Regreso", "Km inicial", "Km final", "Estado", "Acciones"]}
        rows={viajes.map((v) => [
          <span className="font-mono text-xs font-semibold text-primary">{v.id}</span>,
          <span className="font-mono text-xs text-muted-foreground">{v.solicitud}</span>,
          v.chofer,
          <div><p>{v.vehiculo}</p><p className="text-xs text-muted-foreground font-mono">{v.placas}</p></div>,
          <span className="font-mono text-xs">{v.salida}</span>,
          <span className="font-mono text-xs">{v.regreso}</span>,
          <span className="font-mono text-xs">{typeof v.kmInicial === "number" ? v.kmInicial.toLocaleString() : v.kmInicial}</span>,
          <span className="font-mono text-xs">{typeof v.kmFinal === "number" ? v.kmFinal.toLocaleString() : v.kmFinal}</span>,
          <StatusBadge estado={v.estado} />,
          <div className="flex gap-1">
            <Btn variant="ghost" size="sm"><Eye className="w-3.5 h-3.5" /></Btn>
            <Btn variant="ghost" size="sm"><BookOpen className="w-3.5 h-3.5" /></Btn>
            {v.estado === "En curso" && <Btn variant="secondary" size="sm">Finalizar</Btn>}
          </div>
        ])}
      />
    </div>
  );
}

// ─── Módulo Combustible ───────────────────────────────────────────────────────

function ModuloCombustible() {
  const presupuesto = { asignado: 60000, usado: 11760, disponible: 48240 };
  const pct = Math.round((presupuesto.usado / presupuesto.asignado) * 100);

  return (
    <div>
      <PageHeader
        title="Combustible"
        sub="Solicitudes, cargas y presupuesto"
        actions={<Btn variant="primary" size="sm"><Plus className="w-3.5 h-3.5" /> Solicitar combustible</Btn>}
      />

      {/* Presupuesto */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Presupuesto asignado</p>
          <p className="text-2xl font-bold mt-1" style={{ fontFamily: "var(--font-family-display)" }}>${presupuesto.asignado.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Mayo 2026</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Monto utilizado</p>
          <p className="text-2xl font-bold mt-1 text-amber-600" style={{ fontFamily: "var(--font-family-display)" }}>${presupuesto.usado.toLocaleString()}</p>
          <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
            <div className="h-full rounded-full bg-amber-400 transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-xs text-muted-foreground mt-1">{pct}% del presupuesto</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Disponible</p>
          <p className="text-2xl font-bold mt-1 text-emerald-600" style={{ fontFamily: "var(--font-family-display)" }}>${presupuesto.disponible.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">{100 - pct}% restante</p>
        </div>
      </div>

      {/* Gráfico consumo */}
      <div className="bg-card border border-border rounded-xl p-4 mb-6">
        <h3 className="font-semibold text-sm mb-4">Consumo mensual (litros)</h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={dataConsumo} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
            <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => [`${v} L`, "Litros"]} />
            <Bar dataKey="litros" fill="#1b4f91" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Tabla cargas */}
      <div className="bg-card border border-border rounded-xl p-4">
        <h3 className="font-semibold text-sm mb-3">Registro de cargas de combustible</h3>
        <DataTable
          columns={["Vehículo", "Placas", "Litros", "Costo total", "Fecha", "Kilometraje", "Chofer", "Observaciones"]}
          rows={cargas.map((c) => [
            c.vehiculo,
            <span className="font-mono text-xs text-primary font-semibold">{c.placas}</span>,
            <span className="font-mono text-xs">{c.litros} L</span>,
            <span className="font-mono text-xs font-semibold">${c.costo.toLocaleString()}</span>,
            <span className="font-mono text-xs">{c.fecha}</span>,
            <span className="font-mono text-xs">{c.km.toLocaleString()} km</span>,
            c.chofer,
            <span className="text-xs text-muted-foreground">{c.observaciones}</span>
          ])}
        />
      </div>
    </div>
  );
}

// ─── Módulo Bitácora ──────────────────────────────────────────────────────────

function ModuloBitacora() {
  return (
    <div>
      <PageHeader
        title="Bitácora Vehicular"
        sub="Registro de entrega y recepción de unidades"
        actions={<Btn variant="primary" size="sm"><Plus className="w-3.5 h-3.5" /> Nuevo registro</Btn>}
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Formulario */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><BookOpen className="w-4 h-4 text-primary" /> Registro de bitácora</h3>
          <div className="flex flex-col gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">Tipo de registro</label>
              <div className="flex gap-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="tipo" defaultChecked className="accent-primary" /> <span className="text-sm">Entrega</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="tipo" className="accent-primary" /> <span className="text-sm">Recepción</span>
                </label>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">Vehículo</label>
              <Select className="w-full">{vehiculos.map(v => <option key={v.id}>{v.marca} {v.modelo} — {v.placas}</option>)}</Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">Kilometraje</label>
                <Input placeholder="Ej. 48,200" className="w-full" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">Nivel combustible</label>
                <Select className="w-full"><option>100%</option><option>75%</option><option>50%</option><option>25%</option><option>Reserva</option></Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">Estado de limpieza</label>
                <Select className="w-full"><option>Limpio</option><option>Sucio exterior</option><option>Sucio interior</option><option>Sucio general</option></Select>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">Condición física</label>
                <Select className="w-full"><option>Excelente</option><option>Buena</option><option>Regular</option><option>Con daños</option></Select>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">Observaciones</label>
              <textarea className="w-full text-sm border border-border rounded-lg px-3 py-2 bg-input-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none" rows={3} placeholder="Novedades, daños visibles, observaciones..." />
            </div>
            <Btn variant="primary">Guardar registro</Btn>
          </div>
        </div>

        {/* Carga de evidencias */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><Camera className="w-4 h-4 text-primary" /> Evidencias fotográficas</h3>
          <div className="grid grid-cols-2 gap-3">
            {["Frente", "Lateral derecho", "Lateral izquierdo", "Trasera", "Interior", "Tablero", "Nivel de combustible", "Daños visibles"].map((zona) => (
              <div key={zona} className="border-2 border-dashed border-border rounded-lg p-3 flex flex-col items-center gap-2 cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors">
                <Upload className="w-5 h-5 text-muted-foreground" />
                <p className="text-xs text-muted-foreground text-center font-medium">{zona}</p>
              </div>
            ))}
          </div>
          <Btn variant="secondary" className="w-full mt-4 justify-center"><Upload className="w-3.5 h-3.5" /> Subir todas las fotos</Btn>
        </div>
      </div>
    </div>
  );
}

// ─── Módulo Fallas (Kanban) ───────────────────────────────────────────────────

function ModuloFallas() {
  const columnas = ["Pendiente", "En proceso", "Atendido", "Cerrado"];
  const urgenciaCfg: Record<string, string> = {
    Alta: "text-red-700 bg-red-50",
    Media: "text-amber-700 bg-amber-50",
    Baja: "text-blue-700 bg-blue-50",
  };

  return (
    <div>
      <PageHeader
        title="Reporte de Fallas"
        sub="Tablero de gestión por estados"
        actions={<Btn variant="primary" size="sm"><Plus className="w-3.5 h-3.5" /> Reportar falla</Btn>}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {columnas.map((col) => (
          <div key={col} className="bg-muted/50 rounded-xl p-3">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">{col}</h3>
              <span className="bg-border text-foreground text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {fallas.filter(f => f.estado === col).length}
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {fallas.filter(f => f.estado === col).map((f) => (
                <div key={f.id} className="bg-card border border-border rounded-lg p-3 hover:shadow-sm transition-shadow cursor-pointer">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <p className="text-xs font-semibold leading-tight">{f.titulo}</p>
                    <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full flex-shrink-0 ${urgenciaCfg[f.urgencia]}`}>{f.urgencia}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{f.vehiculo}</p>
                  <p className="text-xs text-muted-foreground">{f.descripcion}</p>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-border">
                    <span className="text-xs text-muted-foreground">{f.fecha}</span>
                    <Btn variant="ghost" size="sm"><Eye className="w-3 h-3" /></Btn>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Módulo Mantenimiento ─────────────────────────────────────────────────────

function MaintenanceAlert({ v }: { v: typeof mantenimientos[0] }) {
  const pendiente = v.estado === "Programado";
  return (
    <div className={`border rounded-xl p-3 flex items-start gap-3 ${pendiente ? "border-amber-200 bg-amber-50" : "border-border bg-card"}`}>
      <Wrench className={`w-4 h-4 mt-0.5 flex-shrink-0 ${pendiente ? "text-amber-600" : "text-muted-foreground"}`} />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold truncate">{v.vehiculo}</p>
        <p className="text-xs text-muted-foreground">{v.descripcion}</p>
        <p className="text-xs mt-1"><span className="font-medium">Fecha:</span> {v.fecha} · <span className="font-medium">Costo:</span> ${v.costo.toLocaleString()}</p>
      </div>
      <StatusBadge estado={v.estado} />
    </div>
  );
}

function ModuloMantenimiento() {
  return (
    <div>
      <PageHeader
        title="Mantenimiento"
        sub="Preventivo y correctivo"
        actions={<Btn variant="primary" size="sm"><Plus className="w-3.5 h-3.5" /> Registrar mantenimiento</Btn>}
      />

      {/* Alertas de mantenimiento */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
        <h3 className="text-sm font-semibold text-amber-800 mb-3 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Alertas de mantenimiento próximo</h3>
        <div className="flex flex-col gap-2">
          {mantenimientos.filter(m => m.estado === "Programado" || m.estado === "En proceso").map(m => (
            <MaintenanceAlert key={m.id} v={m} />
          ))}
        </div>
      </div>

      <DataTable
        columns={["Vehículo", "Tipo", "Descripción", "Km servicio", "Fecha", "Prox. fecha", "Prox. km", "Costo", "Estado"]}
        rows={mantenimientos.map((m) => [
          m.vehiculo,
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${m.tipo === "Preventivo" ? "bg-blue-50 text-blue-700" : "bg-red-50 text-red-700"}`}>{m.tipo}</span>,
          m.descripcion,
          <span className="font-mono text-xs">{m.kmServicio.toLocaleString()} km</span>,
          m.fecha,
          m.proximaFecha,
          <span className="font-mono text-xs">{m.proximoKm.toLocaleString()} km</span>,
          <span className="font-mono text-xs font-semibold">${m.costo.toLocaleString()}</span>,
          <StatusBadge estado={m.estado} />
        ])}
      />
    </div>
  );
}

// ─── Módulo Usuarios ──────────────────────────────────────────────────────────

function ModuloUsuarios() {
  const rolCfg: Record<Rol, string> = {
    Administrador: "bg-purple-50 text-purple-700",
    Chofer: "bg-blue-50 text-blue-700",
    Solicitante: "bg-teal-50 text-teal-700",
  };

  return (
    <div>
      <PageHeader
        title="Usuarios y Roles"
        sub="Gestión de accesos al sistema"
        actions={<Btn variant="primary" size="sm"><Plus className="w-3.5 h-3.5" /> Agregar usuario</Btn>}
      />

      <FilterBar>
        <Select><option>Todos los roles</option><option>Administrador</option><option>Chofer</option><option>Solicitante</option></Select>
        <Select><option>Todos los estados</option><option>Activo</option><option>Inactivo</option></Select>
        <Input placeholder="Buscar por nombre o correo..." className="flex-1 min-w-40" />
      </FilterBar>

      <DataTable
        columns={["Usuario", "Correo", "Teléfono", "Departamento", "Rol", "Estado", "Acciones"]}
        rows={usuarios.map((u) => [
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
              {u.nombre.split(" ").map(n => n[0]).slice(0, 2).join("")}
            </div>
            <span className="font-medium text-sm">{u.nombre}</span>
          </div>,
          <span className="text-xs text-muted-foreground">{u.correo}</span>,
          <span className="font-mono text-xs">{u.telefono}</span>,
          u.departamento,
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${rolCfg[u.rol]}`}>{u.rol}</span>,
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${u.estado === "Activo" ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>{u.estado}</span>,
          <div className="flex gap-1">
            <Btn variant="ghost" size="sm"><Eye className="w-3.5 h-3.5" /></Btn>
            <Btn variant="ghost" size="sm"><Edit2 className="w-3.5 h-3.5" /></Btn>
            <Btn variant="ghost" size="sm"><Shield className="w-3.5 h-3.5 text-purple-500" /></Btn>
          </div>
        ])}
      />

      {/* Permisos del calendario */}
      <div className="mt-6 bg-card border border-border rounded-xl p-5">
        <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><Shield className="w-4 h-4 text-primary" /> Permisos de calendario por rol</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 pr-4 text-xs text-muted-foreground uppercase tracking-wide font-semibold">Acción</th>
                {(["Administrador","Chofer","Solicitante"] as Rol[]).map(r => (
                  <th key={r} className="py-2 px-4 text-xs text-muted-foreground uppercase tracking-wide font-semibold">{r}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { accion: "Visualizar eventos", admin: true, chofer: true, solicitante: true },
                { accion: "Crear eventos", admin: true, chofer: false, solicitante: false },
                { accion: "Modificar eventos", admin: true, chofer: false, solicitante: false },
                { accion: "Cancelar eventos", admin: true, chofer: false, solicitante: false },
                { accion: "Aprobar eventos", admin: true, chofer: false, solicitante: false },
                { accion: "Bloquear unidades", admin: true, chofer: false, solicitante: false },
              ].map((row) => (
                <tr key={row.accion} className="border-b border-border last:border-0">
                  <td className="py-2.5 pr-4 text-sm font-medium">{row.accion}</td>
                  {[row.admin, row.chofer, row.solicitante].map((v, i) => (
                    <td key={i} className="py-2.5 px-4 text-center">
                      {v ? <CheckCircle className="w-4 h-4 text-emerald-500 mx-auto" /> : <XCircle className="w-4 h-4 text-red-300 mx-auto" />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Módulo Reportes ──────────────────────────────────────────────────────────

function ModuloReportes() {
  return (
    <div>
      <PageHeader
        title="Reportes Administrativos"
        sub="Análisis de operación de flota — Mayo 2026"
        actions={
          <div className="flex gap-2">
            <Btn variant="secondary" size="sm"><Download className="w-3.5 h-3.5" /> Exportar PDF</Btn>
            <Btn variant="secondary" size="sm"><Download className="w-3.5 h-3.5" /> Exportar Excel</Btn>
          </div>
        }
      />

      <FilterBar>
        <Select><option>Mayo 2026</option><option>Abril 2026</option><option>Marzo 2026</option></Select>
        <Select><option>Todos los vehículos</option>{vehiculos.map(v => <option key={v.id}>{v.placas}</option>)}</Select>
        <Select><option>Todos los tipos</option><option>Uso de vehículos</option><option>Combustible</option><option>Mantenimiento</option></Select>
        <Btn variant="primary" size="sm"><Filter className="w-3.5 h-3.5" /> Aplicar</Btn>
      </FilterBar>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <DashboardCard label="Total salidas" value={61} sub="En el período" icon={Navigation} color="bg-blue-100 text-blue-700" />
        <DashboardCard label="Km recorridos" value="12,480" sub="Total flota" icon={Gauge} color="bg-teal-100 text-teal-700" />
        <DashboardCard label="Consumo total" value="1,640 L" sub="Combustible" icon={Fuel} color="bg-amber-100 text-amber-700" />
        <DashboardCard label="Costo total" value="$34,440" sub="Combustible" icon={TrendingUp} color="bg-purple-100 text-purple-700" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        {/* Uso por vehículo */}
        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><Activity className="w-4 h-4 text-primary" /> Salidas por vehículo</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={dataUsoVehiculos} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
              <XAxis dataKey="vehiculo" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="salidas" fill="#1b4f91" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Distribución por depto */}
        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><Package className="w-4 h-4 text-primary" /> Salidas por departamento</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={dataPorDepto} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                {dataPorDepto.map((_, i) => <Cell key={i} fill={COLORES_PIE[i % COLORES_PIE.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Consumo mensual */}
        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><Fuel className="w-4 h-4 text-amber-500" /> Consumo de combustible (litros/mes)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={dataConsumo} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
              <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="litros" stroke="#ea580c" strokeWidth={2} dot={{ r: 4, fill: "#ea580c" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Costo mensual */}
        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><DollarSign className="w-4 h-4 text-emerald-600" /> Costo de combustible ($ MXN)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={dataConsumo} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
              <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => [`$${Number(v).toLocaleString()}`, "Costo"]} />
              <Bar dataKey="costo" fill="#16a34a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// ─── Módulo Presupuesto ───────────────────────────────────────────────────────

function ModuloPresupuesto() {
  const partidas = [
    { concepto: "Combustible", asignado: 60000, gastado: 11760 },
    { concepto: "Mantenimiento preventivo", asignado: 25000, gastado: 7500 },
    { concepto: "Mantenimiento correctivo", asignado: 15000, gastado: 4200 },
    { concepto: "Servicios externos", asignado: 10000, gastado: 1850 },
  ];
  return (
    <div>
      <PageHeader title="Presupuesto" sub="Control de gasto operativo vehicular — 2026" />
      <div className="grid grid-cols-1 gap-4">
        {partidas.map((p) => {
          const pct = Math.round((p.gastado / p.asignado) * 100);
          const color = pct > 80 ? "bg-red-500" : pct > 60 ? "bg-amber-400" : "bg-emerald-500";
          return (
            <div key={p.concepto} className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="font-semibold text-sm">{p.concepto}</p>
                <span className="font-mono text-xs text-muted-foreground">{pct}% utilizado</span>
              </div>
              <div className="h-2.5 rounded-full bg-muted overflow-hidden mb-2">
                <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Gastado: <span className="font-semibold font-mono text-foreground">${p.gastado.toLocaleString()}</span></span>
                <span>Disponible: <span className="font-semibold font-mono text-emerald-700">${(p.asignado - p.gastado).toLocaleString()}</span></span>
                <span>Asignado: <span className="font-semibold font-mono text-foreground">${p.asignado.toLocaleString()}</span></span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Módulo Configuración ─────────────────────────────────────────────────────

function ModuloConfiguracion() {
  return (
    <div>
      <PageHeader title="Configuración del sistema" sub="Parámetros generales y preferencias" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-semibold text-sm mb-4">Información institucional</h3>
          <div className="flex flex-col gap-3">
            {[
              { label: "Nombre del sistema", val: "Sistema de Gestión de Flota Vehicular" },
              { label: "Institución", val: "Tecnológico Superior de Jalisco" },
              { label: "Unidad", val: "El Grullo, Jalisco" },
              { label: "Correo de soporte", val: "soporte@tsjalisco.edu.mx" },
            ].map((f) => (
              <div key={f.label}>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">{f.label}</label>
                <Input placeholder={f.val} className="w-full" />
              </div>
            ))}
            <Btn variant="primary" className="self-start">Guardar cambios</Btn>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-semibold text-sm mb-4">Alertas automáticas</h3>
          <div className="flex flex-col gap-3">
            {[
              "Alerta de mantenimiento por kilometraje",
              "Alerta de mantenimiento por fecha",
              "Notificación de solicitud pendiente",
              "Alerta de combustible bajo (&lt;25%)",
              "Aviso de vehículo fuera de servicio",
            ].map((a) => (
              <label key={a} className="flex items-center gap-3 cursor-pointer group">
                <input type="checkbox" defaultChecked className="accent-primary w-4 h-4" />
                <span className="text-sm" dangerouslySetInnerHTML={{ __html: a }} />
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

const navItems: { id: Modulo; label: string; icon: React.ElementType }[] = [
  { id: "dashboard",     label: "Dashboard",     icon: LayoutDashboard },
  { id: "agenda",        label: "Agenda",         icon: CalendarDays },
  { id: "vehiculos",     label: "Vehículos",      icon: Truck },
  { id: "solicitudes",   label: "Solicitudes",    icon: ClipboardList },
  { id: "viajes",        label: "Viajes / Salidas", icon: Navigation },
  { id: "combustible",   label: "Combustible",    icon: Fuel },
  { id: "bitacora",      label: "Bitácora",       icon: BookOpen },
  { id: "fallas",        label: "Fallas",         icon: AlertTriangle },
  { id: "mantenimiento", label: "Mantenimiento",  icon: Wrench },
  { id: "presupuesto",   label: "Presupuesto",    icon: DollarSign },
  { id: "reportes",      label: "Reportes",       icon: BarChart2 },
  { id: "usuarios",      label: "Usuarios",       icon: Users },
  { id: "configuracion", label: "Configuración",  icon: Settings },
];

function Sidebar({ modulo, setModulo, collapsed, setCollapsed, mobileOpen, setMobileOpen }: {
  modulo: Modulo; setModulo: (m: Modulo) => void;
  collapsed: boolean; setCollapsed: (v: boolean) => void;
  mobileOpen: boolean; setMobileOpen: (v: boolean) => void;
}) {
  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      <aside
        style={{ fontFamily: "var(--font-family-body)", background: "var(--sidebar)", color: "var(--sidebar-foreground)" }}
        className={`
          fixed top-0 left-0 h-screen z-40 flex flex-col transition-all duration-300
          ${collapsed ? "w-16" : "w-60"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-4 border-b" style={{ borderColor: "var(--sidebar-border)" }}>
          <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
            <Car className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-xs font-bold leading-tight text-white truncate" style={{ fontFamily: "var(--font-family-display)" }}>TSJ Flota</p>
              <p className="text-[10px] opacity-60 truncate">Unidad El Grullo</p>
            </div>
          )}
          <button
            className="hidden lg:flex ml-auto items-center justify-center w-6 h-6 rounded hover:bg-white/10 text-white/60 hover:text-white transition-colors"
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          <button className="lg:hidden ml-auto text-white/60 hover:text-white" onClick={() => setMobileOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 flex flex-col gap-0.5">
          {navItems.map(({ id, label, icon: Icon }) => {
            const active = modulo === id;
            return (
              <button
                key={id}
                onClick={() => { setModulo(id); setMobileOpen(false); }}
                title={collapsed ? label : undefined}
                className={`
                  flex items-center gap-3 px-2.5 py-2 rounded-lg text-left w-full transition-colors text-sm
                  ${active
                    ? "text-white font-semibold"
                    : "text-white/60 hover:text-white/90 hover:bg-white/8"
                  }
                `}
                style={active ? { background: "var(--sidebar-accent)" } : undefined}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {!collapsed && <span className="truncate">{label}</span>}
              </button>
            );
          })}
        </nav>

        {/* User profile mini */}
        <div className="px-3 py-3 border-t" style={{ borderColor: "var(--sidebar-border)" }}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">AV</div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-white truncate">Mtro. A. Vega</p>
                <p className="text-[10px] opacity-60">Administrador</p>
              </div>
            )}
            {!collapsed && <LogOut className="w-4 h-4 text-white/40 hover:text-white cursor-pointer flex-shrink-0" />}
          </div>
        </div>
      </aside>
    </>
  );
}

// ─── Header ───────────────────────────────────────────────────────────────────

function Header({ setMobileOpen, rol, setRol, notifs }: {
  setMobileOpen: (v: boolean) => void;
  rol: Rol; setRol: (r: Rol) => void;
  notifs: number;
}) {
  const [showNotifs, setShowNotifs] = useState(false);

  return (
    <header className="sticky top-0 z-20 bg-card border-b border-border flex items-center gap-3 px-4 py-3 h-14">
      <button className="lg:hidden text-muted-foreground hover:text-foreground" onClick={() => setMobileOpen(true)}>
        <Menu className="w-5 h-5" />
      </button>

      {/* Search */}
      <div className="flex-1 max-w-sm hidden sm:block relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Buscar vehículo, solicitud, usuario..."
          className="w-full pl-9 pr-3 py-1.5 text-sm border border-border rounded-lg bg-input-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Rol switcher */}
        <div className="hidden sm:flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Rol:</span>
          <select
            value={rol}
            onChange={(e) => setRol(e.target.value as Rol)}
            className="text-sm border border-border rounded-lg px-3 py-1.5 bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {(["Administrador", "Chofer", "Solicitante"] as Rol[]).map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

        {/* Notificaciones */}
        <div className="relative">
          <button
            className="relative p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            onClick={() => setShowNotifs(!showNotifs)}
          >
            <Bell className="w-4.5 h-4.5" />
            {notifs > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-destructive text-destructive-foreground rounded-full text-[9px] font-bold flex items-center justify-center">
                {notifs}
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 top-10 w-72 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                <p className="text-sm font-semibold">Notificaciones</p>
                <button className="text-xs text-primary hover:underline">Marcar todo como leído</button>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {[
                  { msg: "Solicitud SOL-001 pendiente de aprobación", time: "Hace 5 min", tipo: "warning" },
                  { msg: "Falla reportada en Toyota Hilux", time: "Hace 20 min", tipo: "error" },
                  { msg: "Mantenimiento próximo: Hilux en 1,800 km", time: "Hace 1 h", tipo: "info" },
                  { msg: "Salida SAL-002 finalizada correctamente", time: "Hace 3 h", tipo: "success" },
                ].map((n, i) => (
                  <div key={i} className="px-4 py-3 border-b border-border last:border-0 hover:bg-muted/40 cursor-pointer">
                    <p className="text-xs font-medium">{n.msg}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{n.time}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Avatar */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">AV</div>
          <div className="hidden md:block">
            <p className="text-xs font-semibold leading-none">Mtro. A. Vega</p>
            <p className="text-[10px] text-muted-foreground">{rol}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

const MODULOS: Record<Modulo, React.ComponentType> = {
  dashboard:     ModuloDashboard,
  agenda:        ModuloAgenda,
  vehiculos:     ModuloVehiculos,
  solicitudes:   ModuloSolicitudes,
  viajes:        ModuloViajes,
  combustible:   ModuloCombustible,
  bitacora:      ModuloBitacora,
  fallas:        ModuloFallas,
  mantenimiento: ModuloMantenimiento,
  presupuesto:   ModuloPresupuesto,
  reportes:      ModuloReportes,
  usuarios:      ModuloUsuarios,
  configuracion: ModuloConfiguracion,
};

export default function App() {
  const [modulo, setModulo] = useState<Modulo>("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [rol, setRol] = useState<Rol>("Administrador");

  const ModuloActivo = MODULOS[modulo];

  return (
    <div className="min-h-screen bg-background" style={{ fontFamily: "var(--font-family-body)" }}>
      <Sidebar
        modulo={modulo} setModulo={setModulo}
        collapsed={collapsed} setCollapsed={setCollapsed}
        mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}
      />

      {/* Main area */}
      <div
        className="transition-all duration-300 flex flex-col min-h-screen"
        style={{ marginLeft: typeof window !== "undefined" && window.innerWidth >= 1024 ? (collapsed ? "4rem" : "15rem") : 0 }}
      >
        {/* Responsive margin via class */}
        <div className={`flex flex-col min-h-screen transition-all duration-300 ${collapsed ? "lg:ml-16" : "lg:ml-60"}`}
          style={{ marginLeft: 0 }}>
          <Header setMobileOpen={setMobileOpen} rol={rol} setRol={setRol} notifs={4} />
          <main className="flex-1 p-4 sm:p-6 overflow-auto">
            <ModuloActivo />
          </main>
          <footer className="px-6 py-3 border-t border-border text-xs text-muted-foreground flex items-center justify-between">
            <span>© 2026 Tecnológico Superior de Jalisco — Unidad El Grullo</span>
            <span className="font-mono">v1.0.0</span>
          </footer>
        </div>
      </div>
    </div>
  );
}
