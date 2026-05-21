import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BarChart2,
  Bell,
  BookOpen,
  CalendarDays,
  Car,
  CheckCircle,
  ClipboardList,
  Download,
  Fuel,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Truck,
  User,
  Users,
  Wrench,
  XCircle,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { downloadDB, getInitialDB, nextId, persistDB, resetDB } from "../lib/storage";
import type {
  BitacoraVehiculo,
  EstadoVehiculo,
  EventoCalendario,
  ReporteFalla,
  RolNombre,
  Salida,
  SistemaVehicularDB,
  SolicitudCombustible,
  SolicitudVehiculo,
  Usuario,
  Vehiculo,
  VistaApp,
} from "../types/sistema";

type Pantalla = "public-calendar" | "login" | "app";

const PASSWORD = "contra123";

const roleViews: Record<RolNombre, VistaApp[]> = {
  Administrador: [
    "dashboard",
    "agenda",
    "vehiculos",
    "solicitudes",
    "salidas",
    "combustible",
    "bitacora",
    "fallas",
    "mantenimiento",
    "reportes",
    "usuarios",
    "configuracion",
  ],
  Chofer: ["dashboard", "agenda", "salidas", "combustible", "bitacora", "fallas", "configuracion"],
  Solicitante: ["agenda", "solicitudes", "configuracion"],
};

const viewLabels: Record<VistaApp, string> = {
  dashboard: "Dashboard",
  agenda: "Agenda",
  vehiculos: "Vehículos",
  solicitudes: "Solicitudes",
  salidas: "Viajes / Salidas",
  combustible: "Combustible",
  bitacora: "Bitácora",
  fallas: "Fallas",
  mantenimiento: "Mantenimiento",
  reportes: "Reportes",
  usuarios: "Usuarios",
  configuracion: "Configuración",
};

const viewIcons: Record<VistaApp, React.ElementType> = {
  dashboard: LayoutDashboard,
  agenda: CalendarDays,
  vehiculos: Truck,
  solicitudes: ClipboardList,
  salidas: Car,
  combustible: Fuel,
  bitacora: BookOpen,
  fallas: AlertTriangle,
  mantenimiento: Wrench,
  reportes: BarChart2,
  usuarios: Users,
  configuracion: Settings,
};

function TSJLogo({ compact = false, inverse = false }: { compact?: boolean; inverse?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <img src="/tsj-logo.svg" alt="Tecnológico Superior de Jalisco" className="h-12 w-12 rounded-xl object-cover shadow-sm" />
      {!compact ? (
        <div className="leading-tight">
          <p className={`text-sm font-bold ${inverse ? "text-white" : "text-foreground"}`}>Tecnológico</p>
          <p className={`text-sm font-bold ${inverse ? "text-white" : "text-foreground"}`}>Superior de Jalisco</p>
        </div>
      ) : null}
    </div>
  );
}

const estadoVehiculoText: Record<EstadoVehiculo, string> = {
  disponible: "Disponible",
  apartado: "Apartado",
  en_uso: "En uso",
  mantenimiento: "Mantenimiento",
  fuera_servicio: "Fuera de servicio",
};

const estadoColor: Record<string, string> = {
  disponible: "bg-emerald-50 text-emerald-700",
  apartado: "bg-blue-50 text-blue-700",
  en_uso: "bg-indigo-50 text-indigo-700",
  mantenimiento: "bg-amber-50 text-amber-700",
  fuera_servicio: "bg-red-50 text-red-700",
  pendiente: "bg-yellow-50 text-yellow-700",
  aprobada: "bg-emerald-50 text-emerald-700",
  rechazada: "bg-red-50 text-red-700",
  cancelada: "bg-gray-100 text-gray-600",
  programada: "bg-blue-50 text-blue-700",
  en_curso: "bg-indigo-50 text-indigo-700",
  finalizada: "bg-slate-100 text-slate-700",
  urgente: "bg-rose-50 text-rose-700",
  normal: "bg-gray-50 text-gray-600",
  prioritaria: "bg-orange-50 text-orange-700",
};

function todayISO() {
  return new Date().toISOString().slice(0, 16);
}

function dateOnly(value: string) {
  return value.slice(0, 10);
}

function overlaps(startA: string, endA: string, startB: string, endB: string) {
  return startA < endB && endA > startB;
}

function dayRangeOverlaps(startA: string, endA: string, startB: string, endB: string) {
  return dateOnly(startA) <= dateOnly(endB) && dateOnly(endA) >= dateOnly(startB);
}

function isValidRange(start: string, end: string) {
  return Boolean(start && end && end > start);
}

function formatDateTime(value: string) {
  if (!value) return "Pendiente";
  return new Date(value).toLocaleString("es-MX", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function byId<T extends Record<string, unknown>>(items: T[], key: keyof T, id: number) {
  return items.find((item) => Number(item[key]) === id);
}

function roleFor(db: SistemaVehicularDB, user: Usuario): RolNombre {
  return byId(db.roles, "id_rol", user.id_rol)?.nombre_rol ?? "Solicitante";
}

function userName(db: SistemaVehicularDB, id: number) {
  const user = byId(db.usuarios, "id_usuario", id);
  return user ? `${user.nombre} ${user.apellido}` : "Sin usuario";
}

function vehicleName(db: SistemaVehicularDB, id: number) {
  const vehiculo = byId(db.vehiculos, "id_vehiculo", id);
  return vehiculo ? `${vehiculo.marca} ${vehiculo.modelo} (${vehiculo.placas})` : "Sin vehículo";
}

function solicitudFolio(id: number) {
  return `SOL-${String(id).padStart(3, "0")}`;
}

function salidaFolio(id: number) {
  return `SAL-${String(id).padStart(3, "0")}`;
}

function mapUrl(query: string) {
  return `https://www.openstreetmap.org/export/embed.html?layer=mapnik&query=${encodeURIComponent(query || "El Grullo, Jalisco, Mexico")}`;
}

function MiniMap({ query }: { query: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-muted">
      <iframe
        title={`Mapa de ${query}`}
        src={mapUrl(query)}
        className="h-52 w-full border-0"
        loading="lazy"
      />
      <div className="flex items-center justify-between gap-3 bg-card px-3 py-2 text-xs">
        <span className="truncate font-semibold">{query}</span>
        <a className="text-primary hover:underline" href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(query)}`} target="_blank" rel="noreferrer">
          Abrir mapa
        </a>
      </div>
    </div>
  );
}

function findSolicitudConflicts(db: SistemaVehicularDB, solicitud: Pick<SolicitudVehiculo, "id_solicitante" | "id_vehiculo" | "fecha_hora_salida" | "fecha_hora_regreso_estimada">, ignoreId?: number) {
  return db.solicitudes_vehiculo.filter((existing) => {
    if (existing.id_solicitud === ignoreId) return false;
    if (["rechazada", "cancelada"].includes(existing.estado_solicitud)) return false;
    const sameRequesterSameDay = existing.id_solicitante === solicitud.id_solicitante && dayRangeOverlaps(solicitud.fecha_hora_salida, solicitud.fecha_hora_regreso_estimada, existing.fecha_hora_salida, existing.fecha_hora_regreso_estimada);
    const sameVehicleSameTime = existing.id_vehiculo === solicitud.id_vehiculo && overlaps(solicitud.fecha_hora_salida, solicitud.fecha_hora_regreso_estimada, existing.fecha_hora_salida, existing.fecha_hora_regreso_estimada);
    return sameRequesterSameDay || sameVehicleSameTime;
  });
}

function syncSolicitudEvent(db: SistemaVehicularDB, solicitud: SolicitudVehiculo): EventoCalendario {
  const existing = db.calendario_agenda.find((event) => event.id_solicitud === solicitud.id_solicitud);
  const isApproved = solicitud.estado_solicitud === "aprobada";
  const isClosed = solicitud.estado_solicitud === "rechazada" || solicitud.estado_solicitud === "cancelada";
  return {
    id_evento_calendario: existing?.id_evento_calendario ?? nextId(db.calendario_agenda, "id_evento_calendario"),
    id_solicitud: solicitud.id_solicitud,
    id_vehiculo: solicitud.id_vehiculo,
    id_usuario_creador: solicitud.id_solicitante,
    titulo: `${solicitudFolio(solicitud.id_solicitud)} · ${solicitud.destino}`,
    descripcion: `${userName(db, solicitud.id_solicitante)} · ${solicitud.motivo_salida}`,
    fecha_inicio: solicitud.fecha_hora_salida,
    fecha_fin: solicitud.fecha_hora_regreso_estimada,
    tipo_evento: isApproved ? "salida" : "apartado",
    estado_evento: isClosed ? "cancelado" : "activo",
    color_evento: isClosed ? "#dc2626" : isApproved ? "#16a34a" : "#2563eb",
    visible_para_solicitante: true,
    visible_para_chofer: true,
    visible_para_administrador: true,
  };
}

function roleUsers(db: SistemaVehicularDB, role: RolNombre) {
  const roleId = db.roles.find((r) => r.nombre_rol === role)?.id_rol;
  return db.usuarios.filter((u) => u.id_rol === roleId && u.estado === "activo");
}

function Badge({ value }: { value: string }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${estadoColor[value] ?? "bg-gray-100 text-gray-700"}`}>
      {value.replaceAll("_", " ")}
    </span>
  );
}

function Button({
  children,
  onClick,
  type = "button",
  variant = "primary",
  disabled = false,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: "primary" | "secondary" | "ghost" | "danger";
  disabled?: boolean;
}) {
  const variants = {
    primary: "bg-primary text-primary-foreground shadow-sm hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-md active:translate-y-0",
    secondary: "bg-secondary text-secondary-foreground border border-border shadow-sm hover:-translate-y-0.5 hover:bg-muted hover:shadow-md active:translate-y-0",
    ghost: "text-muted-foreground hover:bg-muted hover:text-foreground",
    danger: "bg-destructive text-destructive-foreground shadow-sm hover:-translate-y-0.5 hover:bg-destructive/90 hover:shadow-md active:translate-y-0",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-50 ${variants[variant]}`}
    >
      {children}
    </button>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-xs font-semibold text-muted-foreground">
      {label}
      {children}
    </label>
  );
}

function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`rounded-lg border border-border bg-input-background px-3 py-2 text-sm text-foreground shadow-inner outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-ring ${props.className ?? ""}`}
    />
  );
}

function SelectInput(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground shadow-inner outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-ring ${props.className ?? ""}`}
    />
  );
}

function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`min-h-24 rounded-lg border border-border bg-input-background px-3 py-2 text-sm text-foreground shadow-inner outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-ring ${props.className ?? ""}`}
    />
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-border bg-card p-4 ${className}`}>{children}</div>;
}

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="max-h-[88vh] w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border bg-muted/40 px-5 py-4">
          <h2 className="text-lg font-bold">{title}</h2>
          <button className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground" onClick={onClose}>
            <XCircle className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[72vh] overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

function PageHeader({
  title,
  sub,
  actions,
}: {
  title: string;
  sub?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-xl font-bold" style={{ fontFamily: "var(--font-family-display)" }}>
          {title}
        </h1>
        {sub ? <p className="text-sm text-muted-foreground">{sub}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

function PublicCalendar({
  db,
  selectedDate,
  onPick,
  onLogin,
}: {
  db: SistemaVehicularDB;
  selectedDate: string;
  onPick: (date: string) => void;
  onLogin: () => void;
}) {
  const monthAnchor = useMemo(() => new Date(`${selectedDate || "2026-05-22"}T12:00`), [selectedDate]);
  const calendarDays = useMemo(() => {
    const year = monthAnchor.getFullYear();
    const month = monthAnchor.getMonth();
    const firstDay = new Date(year, month, 1);
    const start = new Date(firstDay);
    const mondayOffset = (firstDay.getDay() + 6) % 7;
    start.setDate(firstDay.getDate() - mondayOffset);

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return {
        iso: date.toISOString().slice(0, 10),
        day: date.getDate(),
        inMonth: date.getMonth() === month,
        isToday: date.toISOString().slice(0, 10) === "2026-05-21",
      };
    });
  }, [monthAnchor]);

  const monthLabel = monthAnchor.toLocaleDateString("es-MX", { month: "long", year: "numeric" });
  const weekdayLabels = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  const eventTypeLegend = [
    { label: "Apartado", color: "#2563eb" },
    { label: "Salida aprobada", color: "#16a34a" },
    { label: "Mantenimiento", color: "#ea580c" },
    { label: "Bloqueo", color: "#dc2626" },
    { label: "Institucional", color: "#7c3aed" },
  ];

  const eventsByDate = useMemo(() => {
    return db.calendario_agenda.reduce<Record<string, EventoCalendario[]>>((acc, event) => {
      if (event.estado_evento !== "activo") return acc;
      const key = dateOnly(event.fecha_inicio);
      acc[key] = [...(acc[key] ?? []), event];
      return acc;
    }, {});
  }, []);

  const eventsForDay = (date: string) => eventsByDate[date] ?? [];
  const selectedEvents = eventsForDay(selectedDate);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card px-5 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <TSJLogo compact />
            <div>
              <p className="text-sm font-bold">TSJ Flota</p>
              <p className="text-xs text-muted-foreground">Calendario general de viajes</p>
            </div>
          </div>
          <Button onClick={onLogin}>
            <User className="h-4 w-4" /> Iniciar sesión
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-6">
        <PageHeader
          title="Agenda general de viajes"
          sub="Consulta ocupación, mantenimientos y bloqueos antes de iniciar sesión."
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_340px]">
          <Card className="overflow-hidden p-0">
            <div className="flex flex-col gap-3 border-b border-border bg-card px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase text-muted-foreground">Calendario público</p>
                <h2 className="text-2xl font-bold capitalize" style={{ fontFamily: "var(--font-family-display)" }}>
                  {monthLabel}
                </h2>
              </div>
              <div className="flex flex-wrap gap-3">
                {eventTypeLegend.map((item) => (
                  <span key={item.label} className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-7 border-b border-border bg-muted/40">
              {weekdayLabels.map((day) => (
                <div key={day} className="px-2 py-3 text-center text-xs font-bold uppercase text-muted-foreground">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7">
              {calendarDays.map((day) => {
                const events = eventsForDay(day.iso);
                const active = selectedDate === day.iso;
                return (
                  <button
                    key={day.iso}
                    onClick={() => onPick(day.iso)}
                    className={`min-h-28 border-b border-r border-border p-2 text-left transition last:border-r-0 sm:min-h-36 ${
                      active ? "bg-accent ring-2 ring-inset ring-primary" : day.inMonth ? "bg-card hover:bg-accent/50" : "bg-muted/30 text-muted-foreground"
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between gap-1">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold ${
                          day.isToday ? "bg-primary text-primary-foreground" : active ? "text-primary" : ""
                        }`}
                      >
                        {day.day}
                      </span>
                      {events.length > 0 ? <span className="text-[10px] font-bold text-muted-foreground">{events.length}</span> : null}
                    </div>
                    <div className="space-y-1">
                      {events.slice(0, 2).map((event) => (
                        <div
                          key={event.id_evento_calendario}
                          className="truncate rounded-md px-2 py-1 text-[11px] font-semibold text-white"
                          style={{ backgroundColor: event.color_evento }}
                          title={event.titulo}
                        >
                          {event.titulo}
                        </div>
                      ))}
                      {events.length > 2 ? <p className="px-1 text-[11px] font-semibold text-muted-foreground">+{events.length - 2} más</p> : null}
                      {events.length === 0 && day.inMonth ? <p className="hidden rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 sm:block">Libre</p> : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className="h-fit lg:sticky lg:top-20">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Fecha seleccionada</p>
            <h2 className="mb-1 text-lg font-bold">
              {new Date(`${selectedDate}T12:00`).toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })}
            </h2>
            <p className="mb-4 text-sm text-muted-foreground">Elige esta fecha y continúa para identificar tu rol.</p>
            <div className="space-y-3">
              {selectedEvents.map((event) => (
                <div key={event.id_evento_calendario} className="rounded-lg border border-border p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="text-sm font-bold">{event.titulo}</p>
                    <span className="rounded-full px-2 py-1 text-xs font-semibold text-white" style={{ backgroundColor: event.color_evento }}>
                      {event.tipo_evento}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{vehicleName(db, event.id_vehiculo)}</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(event.fecha_inicio)} - {formatDateTime(event.fecha_fin)}</p>
                </div>
              ))}
              {selectedEvents.length === 0 ? (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                  <p className="font-bold">Día disponible</p>
                  <p>Sin viajes registrados en la agenda pública.</p>
                </div>
              ) : null}
            </div>
            <div className="mt-5">
              <Button onClick={onLogin}>Continuar con esta fecha</Button>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}

function LoginView({
  db,
  selectedDate,
  onLogin,
  onBack,
}: {
  db: SistemaVehicularDB;
  selectedDate: string;
  onLogin: (user: Usuario) => void;
  onBack: () => void;
}) {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submitLogin = (event: FormEvent) => {
    event.preventDefault();
    const user = db.usuarios.find((item) => item.correo.toLowerCase() === correo.trim().toLowerCase() && item.estado === "activo");

    if (!user || password !== PASSWORD) {
      setError("Correo o contraseña incorrectos.");
      return;
    }

    setError("");
    onLogin(user);
  };

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1fr_520px]">
      <section className="relative hidden overflow-hidden bg-[#382d85] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute left-12 top-20 h-44 w-44 rounded-full border border-white" />
          <div className="absolute bottom-20 right-16 h-64 w-64 rounded-full border border-white" />
          <div className="absolute left-1/3 top-1/2 h-28 w-28 rounded-full border border-white" />
        </div>
        <div className="relative">
          <TSJLogo inverse />
        </div>
        <div className="relative max-w-xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-white/70">Sistema de gestión vehicular</p>
          <h1 className="mb-4 text-4xl font-bold leading-tight" style={{ fontFamily: "var(--font-family-display)" }}>
            Acceso institucional para administrar viajes, solicitudes y unidades.
          </h1>
          <p className="text-base text-white/75">
            La fecha seleccionada desde la agenda pública se conserva al iniciar sesión.
          </p>
        </div>
        <p className="relative text-xs text-white/60">Tecnológico Superior de Jalisco · Unidad El Grullo</p>
      </section>

      <section className="flex items-center justify-center p-5">
        <Card className="w-full max-w-md border-0 shadow-xl">
          <div className="mb-6 flex flex-col items-center text-center">
            <TSJLogo />
            <div className="mt-5 flex h-11 w-11 items-center justify-center rounded-lg bg-secondary text-primary">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h1 className="mt-3 text-2xl font-bold">Iniciar sesión</h1>
            <p className="text-sm text-muted-foreground">Ingresa con tu cuenta registrada para continuar.</p>
          </div>

          <div className="mb-5 rounded-lg bg-accent px-4 py-3 text-sm text-accent-foreground">
            Fecha de viaje elegida: <span className="font-bold">{selectedDate}</span>
          </div>

          <form className="space-y-4" onSubmit={submitLogin}>
            <Field label="Correo">
              <TextInput
                autoComplete="username"
                placeholder="usuario@123"
                value={correo}
                onChange={(event) => setCorreo(event.target.value)}
              />
            </Field>
            <Field label="Contraseña">
              <TextInput
                autoComplete="current-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </Field>
            {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
            <Button type="submit">Entrar al sistema</Button>
          </form>

          <div className="mt-5 flex justify-center">
            <Button variant="ghost" onClick={onBack}>Volver al calendario</Button>
          </div>
        </Card>
      </section>
    </div>
  );
}

function AppShell({
  db,
  setDB,
  user,
  selectedDate,
  setSelectedDate,
  onLogout,
}: {
  db: SistemaVehicularDB;
  setDB: (db: SistemaVehicularDB) => void;
  user: Usuario;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  onLogout: () => void;
}) {
  const role = roleFor(db, user);
  const initialView: VistaApp = role === "Solicitante" ? "solicitudes" : role === "Chofer" ? "salidas" : "dashboard";
  const [view, setView] = useState<VistaApp>(initialView);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const views = roleViews[role];
  const roleNotifications = db.notificaciones
    .filter((notification) => role === "Administrador" ? notification.id_usuario === user.id_usuario || notification.id_usuario === 1 : notification.id_usuario === user.id_usuario)
    .sort((a, b) => b.fecha_envio.localeCompare(a.fecha_envio));

  useEffect(() => {
    if (!views.includes(view)) setView(views[0]);
  }, [view, views]);

  const updateDB = (next: SistemaVehicularDB) => {
    persistDB(next);
    setDB(next);
  };

  return (
    <div className="min-h-screen bg-background">
      {mobileOpen ? <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setMobileOpen(false)} /> : null}
      <aside className={`fixed left-0 top-0 z-40 flex h-screen w-64 flex-col bg-sidebar text-sidebar-foreground transition lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center gap-3 border-b border-sidebar-border px-4 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
            <Car className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">TSJ Flota</p>
            <p className="truncate text-xs opacity-70">{role}</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {views.map((item) => {
            const Icon = viewIcons[item];
            return (
              <button
                key={item}
                onClick={() => {
                  setView(item);
                  setMobileOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${
                  view === item ? "bg-sidebar-accent text-white" : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" /> {viewLabels[item]}
              </button>
            );
          })}
        </nav>
        <div className="border-t border-sidebar-border p-3">
          <p className="truncate text-sm font-semibold text-white">{user.nombre} {user.apellido}</p>
          <p className="mb-3 truncate text-xs opacity-70">{user.departamento}</p>
          <Button variant="ghost" onClick={onLogout}>
            <LogOut className="h-4 w-4" /> Cerrar sesión
          </Button>
        </div>
      </aside>

      <div className="lg:ml-64">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-card px-4">
          <button className="lg:hidden" onClick={() => setMobileOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <div className="relative hidden max-w-sm flex-1 sm:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <TextInput className="w-full pl-9" placeholder="Buscar en el prototipo..." />
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="relative">
              <button className="relative rounded-lg p-2 transition hover:bg-muted" onClick={() => setShowNotifications(!showNotifications)}>
                <Bell className="h-5 w-5 text-muted-foreground" />
                {roleNotifications.some((notification) => notification.estado_lectura === "no_leida") ? (
                  <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-destructive" />
                ) : null}
              </button>
              {showNotifications ? (
                <div className="absolute right-0 top-11 z-50 w-80 overflow-hidden rounded-xl border border-border bg-card shadow-xl">
                  <div className="border-b border-border px-4 py-3">
                    <p className="text-sm font-bold">Notificaciones</p>
                    <p className="text-xs text-muted-foreground">{roleNotifications.length} aviso(s) para tu rol</p>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {roleNotifications.map((notification) => (
                      <div key={notification.id_notificacion} className="border-b border-border px-4 py-3 last:border-0">
                        <p className="text-sm font-bold">{notification.titulo}</p>
                        <p className="text-xs text-muted-foreground">{notification.mensaje}</p>
                        <p className="mt-1 text-[11px] text-muted-foreground">{formatDateTime(notification.fecha_envio)}</p>
                      </div>
                    ))}
                    {roleNotifications.length === 0 ? <p className="px-4 py-6 text-sm text-muted-foreground">Sin notificaciones.</p> : null}
                  </div>
                </div>
              ) : null}
            </div>
            <div className="text-right">
              <p className="text-xs font-bold">{user.nombre} {user.apellido}</p>
              <p className="text-[11px] text-muted-foreground">{role}</p>
            </div>
          </div>
        </header>
        <main className="p-4 sm:p-6">
          {view === "dashboard" ? <Dashboard db={db} user={user} role={role} setView={setView} selectedDate={selectedDate} setSelectedDate={setSelectedDate} /> : null}
          {view === "agenda" ? <Agenda db={db} setDB={updateDB} user={user} role={role} selectedDate={selectedDate} setSelectedDate={setSelectedDate} /> : null}
          {view === "vehiculos" ? <Vehiculos db={db} setDB={updateDB} /> : null}
          {view === "solicitudes" ? <Solicitudes db={db} setDB={updateDB} user={user} role={role} selectedDate={selectedDate} /> : null}
          {view === "salidas" ? <Salidas db={db} setDB={updateDB} user={user} role={role} onNeedBitacora={() => setView("bitacora")} /> : null}
          {view === "combustible" ? <Combustible db={db} setDB={updateDB} user={user} role={role} /> : null}
          {view === "bitacora" ? <Bitacora db={db} setDB={updateDB} user={user} /> : null}
          {view === "fallas" ? <Fallas db={db} setDB={updateDB} user={user} role={role} /> : null}
          {view === "mantenimiento" ? <MantenimientoView db={db} /> : null}
          {view === "reportes" ? <Reportes db={db} setDB={updateDB} user={user} /> : null}
          {view === "usuarios" ? <Usuarios db={db} setDB={updateDB} /> : null}
          {view === "configuracion" ? <Configuracion db={db} setDB={setDB} role={role} /> : null}
        </main>
      </div>
    </div>
  );
}

function Dashboard({
  db,
  user,
  role,
  setView,
  selectedDate,
  setSelectedDate,
}: {
  db: SistemaVehicularDB;
  user: Usuario;
  role: RolNombre;
  setView: (view: VistaApp) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
}) {
  const pending = db.solicitudes_vehiculo.filter((s) => s.estado_solicitud === "pendiente").length;
  const activeTrips = db.salidas.filter((s) => s.estado_salida === "programada" || s.estado_salida === "en_curso").length;
  const budget = db.presupuesto_combustible[0];
  const chart = db.vehiculos.map((v) => ({
    name: v.modelo,
    km: v.kilometraje_actual,
  }));
  const compactDays = Array.from({ length: 10 }, (_, index) => {
    const day = new Date(`${selectedDate}T12:00`);
    day.setDate(day.getDate() + index);
    const iso = day.toISOString().slice(0, 10);
    return {
      iso,
      label: day.toLocaleDateString("es-MX", { weekday: "short", day: "numeric" }),
      events: db.calendario_agenda.filter((event) => dateOnly(event.fecha_inicio) === iso && event.estado_evento === "activo"),
    };
  });
  const nextTrips = db.solicitudes_vehiculo
    .filter((s) => s.estado_solicitud !== "cancelada" && s.estado_solicitud !== "rechazada")
    .sort((a, b) => a.fecha_hora_salida.localeCompare(b.fecha_hora_salida))
    .slice(0, 5);
  const driverTrips = db.salidas
    .filter((salida) => salida.id_chofer === user.id_usuario && salida.estado_salida !== "cancelada" && salida.estado_salida !== "finalizada")
    .map((salida) => ({ salida, solicitud: byId(db.solicitudes_vehiculo, "id_solicitud", salida.id_solicitud) }))
    .filter((item) => Boolean(item.solicitud));
  const shortcuts: { label: string; view: VistaApp; icon: React.ElementType }[] =
    role === "Administrador"
      ? [
          { label: "Aprobar solicitudes", view: "solicitudes", icon: ClipboardList },
          { label: "Bloquear unidad", view: "agenda", icon: CalendarDays },
          { label: "Ver salidas", view: "salidas", icon: Car },
          { label: "Reportes", view: "reportes", icon: BarChart2 },
        ]
      : role === "Chofer"
        ? [
            { label: "Mis salidas", view: "salidas", icon: Car },
            { label: "Registrar bitácora", view: "bitacora", icon: BookOpen },
            { label: "Solicitar combustible", view: "combustible", icon: Fuel },
            { label: "Reportar falla", view: "fallas", icon: AlertTriangle },
          ]
        : [
            { label: "Nueva solicitud", view: "solicitudes", icon: ClipboardList },
            { label: "Ver agenda", view: "agenda", icon: CalendarDays },
            { label: "Mis solicitudes", view: "solicitudes", icon: User },
          ];

  return (
    <div>
      <PageHeader title={`Panel ${role}`} sub="Resumen operativo del prototipo con datos guardados localmente." />
      {role === "Chofer" ? (
        <div className="mb-5 grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Viajes autorizados asignados</h2>
                <p className="text-sm text-muted-foreground">Salidas que debes atender.</p>
              </div>
              <Button onClick={() => setView("salidas")}>Ir a salidas</Button>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {driverTrips.map(({ salida, solicitud }) => (
                <button key={salida.id_salida} onClick={() => setView("salidas")} className="rounded-xl border border-border p-4 text-left transition hover:border-primary/40 hover:bg-accent/40 hover:shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-bold">{salidaFolio(salida.id_salida)} · {solicitud?.destino}</p>
                      <p className="text-sm text-muted-foreground">{solicitud ? vehicleName(db, solicitud.id_vehiculo) : "Sin vehículo"}</p>
                      <p className="text-sm text-muted-foreground">{solicitud ? formatDateTime(solicitud.fecha_hora_salida) : ""}</p>
                    </div>
                    <Badge value={salida.estado_salida} />
                  </div>
                </button>
              ))}
              {driverTrips.length === 0 ? <p className="rounded-lg bg-muted/50 p-4 text-sm text-muted-foreground">No tienes viajes autorizados pendientes.</p> : null}
            </div>
          </Card>
          <Card>
            <h2 className="mb-3 text-lg font-bold">Calendario rápido</h2>
            <div className="grid grid-cols-2 gap-2">
              {compactDays.map((day) => (
                <button
                  key={day.iso}
                  onClick={() => {
                    setSelectedDate(day.iso);
                    setView("agenda");
                  }}
                  className={`rounded-lg border p-3 text-left transition hover:border-primary/50 ${day.iso === selectedDate ? "border-primary bg-accent" : "border-border bg-background"}`}
                >
                  <p className="text-xs font-bold capitalize">{day.label}</p>
                  <p className="text-xs text-muted-foreground">{day.events.length} evento(s)</p>
                  <div className="mt-2 flex gap-1">
                    {day.events.slice(0, 4).map((event) => <span key={event.id_evento_calendario} className="h-2 w-2 rounded-full" style={{ backgroundColor: event.color_evento }} />)}
                  </div>
                </button>
              ))}
            </div>
          </Card>
        </div>
      ) : null}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {shortcuts.map((shortcut) => {
          const Icon = shortcut.icon;
          return (
            <button
              key={shortcut.label}
              onClick={() => setView(shortcut.view)}
              className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <span className="rounded-lg bg-secondary p-3 text-primary"><Icon className="h-5 w-5" /></span>
              <span className="text-sm font-bold">{shortcut.label}</span>
            </button>
          );
        })}
      </div>
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric title="Vehículos disponibles" value={db.vehiculos.filter((v) => v.estado_actual === "disponible").length} icon={Truck} />
        <Metric title="Solicitudes pendientes" value={pending} icon={ClipboardList} />
        <Metric title="Salidas activas" value={activeTrips} icon={CalendarDays} />
        <Metric title="Presupuesto disponible" value={`$${budget?.monto_disponible.toLocaleString() ?? 0}`} icon={Fuel} />
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_380px]">
        <Card>
          <h2 className="mb-4 text-base font-bold">Kilometraje por unidad</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chart}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="km" fill="#1b4f91" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <div className="space-y-5">
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold">Agenda rápida</h2>
              <Button variant="ghost" onClick={() => setView("agenda")}>Ver agenda</Button>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {compactDays.map((day) => (
                <button
                  key={day.iso}
                  onClick={() => setSelectedDate(day.iso)}
                  className={`rounded-lg border p-2 text-left transition hover:border-primary/50 ${day.iso === selectedDate ? "border-primary bg-accent" : "border-border bg-background"}`}
                >
                  <p className="text-xs font-bold capitalize">{day.label}</p>
                  <div className="mt-2 flex gap-1">
                    {day.events.slice(0, 3).map((event) => <span key={event.id_evento_calendario} className="h-2 w-2 rounded-full" style={{ backgroundColor: event.color_evento }} />)}
                  </div>
                </button>
              ))}
            </div>
          </Card>
          <Card>
            <h2 className="mb-3 text-base font-bold">Próximos viajes</h2>
            <div className="space-y-2">
              {nextTrips.map((solicitud) => (
                <button key={solicitud.id_solicitud} onClick={() => setView("solicitudes")} className="w-full rounded-lg border border-border p-3 text-left transition hover:border-primary/40 hover:bg-accent/40">
                  <p className="text-sm font-bold">{solicitudFolio(solicitud.id_solicitud)} · {solicitud.destino}</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(solicitud.fecha_hora_salida)} · {userName(db, solicitud.id_solicitante)}</p>
                </button>
              ))}
            </div>
          </Card>
          <Card>
            <h2 className="mb-3 text-base font-bold">Alertas</h2>
          <div className="space-y-3">
            {db.reportes_fallas.filter((f) => f.estado_reporte !== "cerrado").map((falla) => (
              <div key={falla.id_reporte_falla} className="rounded-lg border-l-4 border-red-500 bg-red-50 p-3 text-sm text-red-800">
                <p className="font-bold">{falla.titulo}</p>
                <p className="text-xs">{vehicleName(db, falla.id_vehiculo)}</p>
              </div>
            ))}
            {db.mantenimientos.filter((m) => m.estado === "programado").map((m) => (
              <div key={m.id_mantenimiento} className="rounded-lg border-l-4 border-orange-500 bg-orange-50 p-3 text-sm text-orange-800">
                <p className="font-bold">{m.descripcion}</p>
                <p className="text-xs">{vehicleName(db, m.id_vehiculo)}</p>
              </div>
            ))}
          </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Metric({ title, value, icon: Icon }: { title: string; value: string | number; icon: React.ElementType }) {
  return (
    <Card className="flex items-center gap-4">
      <div className="rounded-lg bg-secondary p-3 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-xs font-semibold uppercase text-muted-foreground">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </Card>
  );
}

function Agenda({
  db,
  setDB,
  user,
  role,
  selectedDate,
  setSelectedDate,
}: {
  db: SistemaVehicularDB;
  setDB: (db: SistemaVehicularDB) => void;
  user: Usuario;
  role: RolNombre;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
}) {
  const [vehiculoId, setVehiculoId] = useState(db.vehiculos[0]?.id_vehiculo ?? 1);
  const [motivo, setMotivo] = useState("");
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
  const events = db.calendario_agenda.filter((event) => dateOnly(event.fecha_inicio) === selectedDate && event.estado_evento === "activo");
  const selectedEvent = selectedEventId ? db.calendario_agenda.find((event) => event.id_evento_calendario === selectedEventId) : null;
  const selectedSolicitud = selectedEvent?.id_solicitud ? byId(db.solicitudes_vehiculo, "id_solicitud", selectedEvent.id_solicitud) : null;
  const mySolicitudes = db.solicitudes_vehiculo
    .filter((solicitud) => solicitud.id_solicitante === user.id_usuario)
    .sort((a, b) => b.fecha_hora_salida.localeCompare(a.fecha_hora_salida));
  const activeBlocks = db.bloqueos_calendario.filter((bloqueo) => bloqueo.estado_bloqueo === "activo");

  const blockVehicle = () => {
    const nextBlockId = nextId(db.bloqueos_calendario, "id_bloqueo");
    const nextEventId = nextId(db.calendario_agenda, "id_evento_calendario");
    const next: SistemaVehicularDB = {
      ...db,
      vehiculos: db.vehiculos.map((v) => v.id_vehiculo === vehiculoId ? { ...v, estado_actual: "fuera_servicio" } : v),
      bloqueos_calendario: [
        ...db.bloqueos_calendario,
        {
          id_bloqueo: nextBlockId,
          id_vehiculo: vehiculoId,
          id_usuario_registra: user.id_usuario,
          motivo_bloqueo: motivo || "Bloqueo administrativo",
          fecha_inicio: `${selectedDate}T08:00`,
          fecha_fin: `${selectedDate}T18:00`,
          tipo_bloqueo: "reservado_admin",
          estado_bloqueo: "activo",
        },
      ],
      calendario_agenda: [
        ...db.calendario_agenda,
        {
          id_evento_calendario: nextEventId,
          id_solicitud: null,
          id_vehiculo: vehiculoId,
          id_usuario_creador: user.id_usuario,
          titulo: "Bloqueo de unidad",
          descripcion: motivo || "Bloqueo administrativo",
          fecha_inicio: `${selectedDate}T08:00`,
          fecha_fin: `${selectedDate}T18:00`,
          tipo_evento: "bloqueo",
          estado_evento: "activo",
          color_evento: "#dc2626",
          visible_para_solicitante: true,
          visible_para_chofer: true,
          visible_para_administrador: true,
        },
      ],
    };
    setMotivo("");
    setDB(next);
  };

  const unblockVehicle = (idVehiculo: number) => {
    setDB({
      ...db,
      vehiculos: db.vehiculos.map((vehiculo) => vehiculo.id_vehiculo === idVehiculo ? { ...vehiculo, estado_actual: "disponible" } : vehiculo),
      bloqueos_calendario: db.bloqueos_calendario.map((bloqueo) => bloqueo.id_vehiculo === idVehiculo && bloqueo.estado_bloqueo === "activo" ? { ...bloqueo, estado_bloqueo: "finalizado" } : bloqueo),
      calendario_agenda: db.calendario_agenda.map((event) => event.id_vehiculo === idVehiculo && event.tipo_evento === "bloqueo" && event.estado_evento === "activo" ? { ...event, estado_evento: "finalizado" } : event),
    });
  };

  return (
    <div>
      <PageHeader
        title="Agenda de viajes"
        sub="Eventos del calendario alineados con solicitudes, salidas, mantenimientos y bloqueos."
        actions={<TextInput type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} />}
      />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_360px]">
        <Card>
          <h2 className="mb-4 text-base font-bold">Eventos del {selectedDate}</h2>
          <div className="space-y-3">
            {events.map((event) => (
              <button key={event.id_evento_calendario} onClick={() => setSelectedEventId(event.id_evento_calendario)} className="w-full rounded-lg border border-border p-4 text-left transition hover:border-primary/40 hover:bg-accent/40 hover:shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold">{event.titulo}</p>
                    <p className="text-sm text-muted-foreground">{vehicleName(db, event.id_vehiculo)}</p>
                  </div>
                  <span className="rounded-full px-3 py-1 text-xs font-bold text-white" style={{ backgroundColor: event.color_evento }}>
                    {event.tipo_evento}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{formatDateTime(event.fecha_inicio)} - {formatDateTime(event.fecha_fin)}</p>
                <p className="text-sm">{event.descripcion}</p>
              </button>
            ))}
            {events.length === 0 ? <p className="text-sm text-muted-foreground">No hay eventos en esta fecha.</p> : null}
          </div>
        </Card>
        <Card>
          <h2 className="mb-4 text-base font-bold">{role === "Administrador" ? "Bloquear unidad" : "Disponibilidad"}</h2>
          {role === "Administrador" ? (
            <div className="space-y-3">
              <Field label="Vehículo">
                <SelectInput value={vehiculoId} onChange={(event) => setVehiculoId(Number(event.target.value))}>
                  {db.vehiculos.map((v) => <option key={v.id_vehiculo} value={v.id_vehiculo}>{vehicleName(db, v.id_vehiculo)}</option>)}
                </SelectInput>
              </Field>
              <Field label="Motivo">
                <TextArea value={motivo} onChange={(event) => setMotivo(event.target.value)} placeholder="Mantenimiento, reservado por dirección, fuera de servicio..." />
              </Field>
              <Button onClick={blockVehicle}>Guardar bloqueo</Button>
              <div className="border-t border-border pt-3">
                <h3 className="mb-2 text-sm font-bold">Bloqueos activos</h3>
                <div className="space-y-2">
                  {activeBlocks.map((bloqueo) => (
                    <div key={bloqueo.id_bloqueo} className="rounded-lg border border-border p-3">
                      <p className="text-sm font-bold">{vehicleName(db, bloqueo.id_vehiculo)}</p>
                      <p className="text-xs text-muted-foreground">{bloqueo.motivo_bloqueo}</p>
                      <Button variant="secondary" onClick={() => unblockVehicle(bloqueo.id_vehiculo)}>Desbloquear</Button>
                    </div>
                  ))}
                  {activeBlocks.length === 0 ? <p className="text-sm text-muted-foreground">No hay bloqueos activos.</p> : null}
                </div>
              </div>
            </div>
          ) : role === "Solicitante" ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">Tus viajes aparecen aquí. La agenda de la izquierda muestra todos los eventos para revisar disponibilidad.</p>
              {mySolicitudes.slice(0, 6).map((solicitud) => (
                <button
                  key={solicitud.id_solicitud}
                  onClick={() => setSelectedEventId(db.calendario_agenda.find((event) => event.id_solicitud === solicitud.id_solicitud)?.id_evento_calendario ?? null)}
                  className="w-full rounded-lg border border-border p-3 text-left transition hover:border-primary/40 hover:bg-accent/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold">{solicitudFolio(solicitud.id_solicitud)} · {solicitud.destino}</p>
                      <p className="text-xs text-muted-foreground">{formatDateTime(solicitud.fecha_hora_salida)}</p>
                    </div>
                    <Badge value={solicitud.estado_solicitud} />
                  </div>
                </button>
              ))}
              {mySolicitudes.length === 0 ? <p className="rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">Aún no tienes solicitudes.</p> : null}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Puedes consultar la agenda. Para pedir vehículo, entra al módulo Solicitudes.</p>
          )}
        </Card>
      </div>
      {selectedEvent ? (
        <Modal title={selectedEvent.titulo} onClose={() => setSelectedEventId(null)}>
          <div className="mb-4 flex flex-wrap gap-2">
            <span className="rounded-full px-3 py-1 text-xs font-bold text-white" style={{ backgroundColor: selectedEvent.color_evento }}>{selectedEvent.tipo_evento}</span>
            <Badge value={selectedEvent.estado_evento} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Vehículo</p>
              <p className="font-bold">{vehicleName(db, selectedEvent.id_vehiculo)}</p>
            </div>
            <div className="rounded-xl bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Creador</p>
              <p className="font-bold">{userName(db, selectedEvent.id_usuario_creador)}</p>
            </div>
            <div className="rounded-xl bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Salida</p>
              <p className="font-bold">{formatDateTime(selectedEvent.fecha_inicio)}</p>
            </div>
            <div className="rounded-xl bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Llegada</p>
              <p className="font-bold">{formatDateTime(selectedEvent.fecha_fin)}</p>
            </div>
          </div>
          {selectedSolicitud ? (
            <div className="mt-4 rounded-xl border border-border p-4">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Solicitud relacionada</p>
              <p className="font-bold">{solicitudFolio(selectedSolicitud.id_solicitud)} · {selectedSolicitud.destino}</p>
              <p className="text-sm text-muted-foreground">{userName(db, selectedSolicitud.id_solicitante)} · {selectedSolicitud.motivo_salida}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge value={selectedSolicitud.estado_solicitud} />
                <Badge value={selectedSolicitud.prioridad} />
              </div>
              <div className="mt-4">
                <MiniMap query={selectedSolicitud.ubicacion_destino || selectedSolicitud.destino} />
              </div>
            </div>
          ) : null}
        </Modal>
      ) : null}
    </div>
  );
}

function Vehiculos({ db, setDB }: { db: SistemaVehicularDB; setDB: (db: SistemaVehicularDB) => void }) {
  const [form, setForm] = useState({
    placas: "",
    marca: "",
    modelo: "",
    anio: "2026",
    tipo: "Auto",
    capacidad_pasajeros: "5",
    kilometraje_actual: "0",
    nivel_combustible_actual: "100",
    observaciones: "",
  });

  const updateForm = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const addVehicle = (event: FormEvent) => {
    event.preventDefault();
    const vehiculo: Vehiculo = {
      id_vehiculo: nextId(db.vehiculos, "id_vehiculo"),
      placas: form.placas.toUpperCase(),
      marca: form.marca,
      modelo: form.modelo,
      anio: Number(form.anio),
      tipo: form.tipo,
      capacidad_pasajeros: Number(form.capacidad_pasajeros),
      estado_actual: "disponible",
      kilometraje_actual: Number(form.kilometraje_actual),
      nivel_combustible_actual: Number(form.nivel_combustible_actual),
      observaciones: form.observaciones || "Vehículo dado de alta por administrador.",
    };
    setDB({ ...db, vehiculos: [...db.vehiculos, vehiculo] });
    setForm({ placas: "", marca: "", modelo: "", anio: "2026", tipo: "Auto", capacidad_pasajeros: "5", kilometraje_actual: "0", nivel_combustible_actual: "100", observaciones: "" });
  };

  const changeState = (vehiculo: Vehiculo, estado: EstadoVehiculo) => {
    setDB({ ...db, vehiculos: db.vehiculos.map((v) => v.id_vehiculo === vehiculo.id_vehiculo ? { ...v, estado_actual: estado } : v) });
  };

  const unlockVehicle = (vehiculo: Vehiculo) => {
    setDB({
      ...db,
      vehiculos: db.vehiculos.map((v) => v.id_vehiculo === vehiculo.id_vehiculo ? { ...v, estado_actual: "disponible" } : v),
      bloqueos_calendario: db.bloqueos_calendario.map((bloqueo) => bloqueo.id_vehiculo === vehiculo.id_vehiculo && bloqueo.estado_bloqueo === "activo" ? { ...bloqueo, estado_bloqueo: "finalizado" } : bloqueo),
      calendario_agenda: db.calendario_agenda.map((event) => event.id_vehiculo === vehiculo.id_vehiculo && event.tipo_evento === "bloqueo" && event.estado_evento === "activo" ? { ...event, estado_evento: "finalizado" } : event),
    });
  };

  return (
    <div>
      <PageHeader title="Vehículos" sub="Inventario operativo de unidades. Alta, baja y desbloqueo." />
      <div className="mb-5 grid grid-cols-1 gap-5 xl:grid-cols-[420px_1fr]">
        <Card>
          <h2 className="mb-4 text-base font-bold">Dar de alta vehículo</h2>
          <form className="space-y-3" onSubmit={addVehicle}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Placas"><TextInput required value={form.placas} onChange={(event) => updateForm("placas", event.target.value)} /></Field>
              <Field label="Marca"><TextInput required value={form.marca} onChange={(event) => updateForm("marca", event.target.value)} /></Field>
              <Field label="Modelo"><TextInput required value={form.modelo} onChange={(event) => updateForm("modelo", event.target.value)} /></Field>
              <Field label="Año"><TextInput required type="number" value={form.anio} onChange={(event) => updateForm("anio", event.target.value)} /></Field>
              <Field label="Tipo"><TextInput required value={form.tipo} onChange={(event) => updateForm("tipo", event.target.value)} /></Field>
              <Field label="Capacidad"><TextInput required type="number" value={form.capacidad_pasajeros} onChange={(event) => updateForm("capacidad_pasajeros", event.target.value)} /></Field>
              <Field label="Kilometraje"><TextInput required type="number" value={form.kilometraje_actual} onChange={(event) => updateForm("kilometraje_actual", event.target.value)} /></Field>
              <Field label="Gasolina (%)"><TextInput required type="number" min={0} max={100} value={form.nivel_combustible_actual} onChange={(event) => updateForm("nivel_combustible_actual", event.target.value)} /></Field>
            </div>
            <Field label="Observaciones"><TextArea value={form.observaciones} onChange={(event) => updateForm("observaciones", event.target.value)} /></Field>
            <Button type="submit">Guardar vehículo</Button>
          </form>
        </Card>
        <Card>
          <h2 className="mb-4 text-base font-bold">Resumen de flota</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Metric title="Total" value={db.vehiculos.length} icon={Truck} />
            <Metric title="Disponibles" value={db.vehiculos.filter((v) => v.estado_actual === "disponible").length} icon={CheckCircle} />
          </div>
        </Card>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {db.vehiculos.map((vehiculo) => (
          <Card key={vehiculo.id_vehiculo}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-bold">{vehicleName(db, vehiculo.id_vehiculo)}</h2>
                <p className="text-sm text-muted-foreground">{vehiculo.tipo} · {vehiculo.capacidad_pasajeros} pasajeros · {vehiculo.anio}</p>
              </div>
              <Badge value={vehiculo.estado_actual} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <p><span className="text-muted-foreground">KM:</span> {vehiculo.kilometraje_actual.toLocaleString()}</p>
              <p><span className="text-muted-foreground">Combustible:</span> {vehiculo.nivel_combustible_actual}%</p>
              <p className="col-span-2 text-muted-foreground">{vehiculo.observaciones}</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => changeState(vehiculo, "disponible")}>Disponible</Button>
              <Button variant="secondary" onClick={() => changeState(vehiculo, "mantenimiento")}>Mantenimiento</Button>
              {vehiculo.estado_actual === "fuera_servicio" ? <Button onClick={() => unlockVehicle(vehiculo)}>Desbloquear</Button> : null}
              <Button variant="danger" onClick={() => changeState(vehiculo, "fuera_servicio")}>Fuera de servicio</Button>
              <Button variant="danger" onClick={() => changeState(vehiculo, "fuera_servicio")}>Dar de baja</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Solicitudes({
  db,
  setDB,
  user,
  role,
  selectedDate,
}: {
  db: SistemaVehicularDB;
  setDB: (db: SistemaVehicularDB) => void;
  user: Usuario;
  role: RolNombre;
  selectedDate: string;
}) {
  const firstAvailable = db.vehiculos.find((v) => v.estado_actual === "disponible") ?? db.vehiculos[0];
  const [vehiculoId, setVehiculoId] = useState(firstAvailable?.id_vehiculo ?? 1);
  const [destino, setDestino] = useState("");
  const [ubicacion, setUbicacion] = useState("");
  const [motivo, setMotivo] = useState("");
  const [fechaSalida, setFechaSalida] = useState(`${selectedDate}T08:00`);
  const [fechaRegreso, setFechaRegreso] = useState(`${selectedDate}T18:00`);
  const [prioridad, setPrioridad] = useState<"normal" | "urgente" | "prioritaria">("normal");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [formError, setFormError] = useState("");

  const myRequests = role === "Administrador" ? db.solicitudes_vehiculo : db.solicitudes_vehiculo.filter((s) => s.id_solicitante === user.id_usuario);

  const draftSolicitud = {
    id_solicitante: role === "Administrador" && editingId ? db.solicitudes_vehiculo.find((s) => s.id_solicitud === editingId)?.id_solicitante ?? user.id_usuario : user.id_usuario,
    id_vehiculo: vehiculoId,
    fecha_hora_salida: fechaSalida,
    fecha_hora_regreso_estimada: fechaRegreso,
  };
  const conflicts = isValidRange(fechaSalida, fechaRegreso) ? findSolicitudConflicts(db, draftSolicitud, editingId ?? undefined) : [];
  const hasOverlap = conflicts.length > 0;
  const selectedDetail = detailId ? db.solicitudes_vehiculo.find((s) => s.id_solicitud === detailId) : null;

  const clearForm = () => {
    setEditingId(null);
    setDestino("");
    setUbicacion("");
    setMotivo("");
    setPrioridad("normal");
    setFechaSalida(`${selectedDate}T08:00`);
    setFechaRegreso(`${selectedDate}T18:00`);
    setVehiculoId(firstAvailable?.id_vehiculo ?? 1);
    setFormError("");
  };

  const editSolicitud = (solicitud: SolicitudVehiculo) => {
    setEditingId(solicitud.id_solicitud);
    setVehiculoId(solicitud.id_vehiculo);
    setDestino(solicitud.destino);
    setUbicacion(solicitud.ubicacion_destino);
    setMotivo(solicitud.motivo_salida);
    setFechaSalida(solicitud.fecha_hora_salida);
    setFechaRegreso(solicitud.fecha_hora_regreso_estimada);
    setPrioridad(solicitud.prioridad);
    setFormError("");
  };

  const createRequest = (event: FormEvent) => {
    event.preventDefault();
    if (!isValidRange(fechaSalida, fechaRegreso)) {
      setFormError("La fecha de regreso debe ser posterior a la fecha de salida.");
      return;
    }
    if (hasOverlap) {
      setFormError("No se puede guardar: el solicitante ya tiene viaje ese día o el vehículo está ocupado en ese horario.");
      return;
    }
    setFormError("");

    if (editingId) {
      const original = db.solicitudes_vehiculo.find((s) => s.id_solicitud === editingId);
      if (!original) return;
      const updated: SolicitudVehiculo = {
        ...original,
        id_vehiculo: vehiculoId,
        destino,
        ubicacion_destino: ubicacion || destino,
        motivo_salida: motivo,
        fecha_hora_salida: fechaSalida,
        fecha_hora_regreso_estimada: fechaRegreso,
        prioridad,
        estado_solicitud: original.estado_solicitud === "aprobada" ? "modificada" : original.estado_solicitud,
        observaciones: "Solicitud modificada desde prototipo.",
      };
      const eventUpdated = syncSolicitudEvent(db, updated);
      setDB({
        ...db,
        solicitudes_vehiculo: db.solicitudes_vehiculo.map((s) => s.id_solicitud === editingId ? updated : s),
        calendario_agenda: db.calendario_agenda.map((calendarEvent) => calendarEvent.id_solicitud === editingId ? eventUpdated : calendarEvent),
        salidas: updated.estado_solicitud === "modificada" ? db.salidas.filter((salida) => salida.id_solicitud !== editingId) : db.salidas,
        notificaciones: [
          ...db.notificaciones,
          {
            id_notificacion: nextId(db.notificaciones, "id_notificacion"),
            id_usuario: 1,
            id_solicitud: updated.id_solicitud,
            titulo: "Solicitud modificada",
            mensaje: `${userName(db, updated.id_solicitante)} modificó ${solicitudFolio(updated.id_solicitud)}.`,
            tipo_notificacion: "cambio",
            estado_lectura: "no_leida",
            fecha_envio: todayISO(),
          },
        ],
      });
      clearForm();
      return;
    }

    const id = nextId(db.solicitudes_vehiculo, "id_solicitud");
    const solicitud: SolicitudVehiculo = {
      id_solicitud: id,
      id_solicitante: user.id_usuario,
      id_vehiculo: vehiculoId,
      destino,
      ubicacion_destino: ubicacion || destino,
      motivo_salida: motivo,
      tipo_salida: "administrativa",
      fecha_hora_salida: fechaSalida,
      fecha_hora_regreso_estimada: fechaRegreso,
      prioridad,
      estado_solicitud: "pendiente",
      fecha_solicitud: todayISO(),
      observaciones: "Solicitud creada desde prototipo.",
    };
    const evento = syncSolicitudEvent(db, solicitud);
    setDB({
      ...db,
      solicitudes_vehiculo: [...db.solicitudes_vehiculo, solicitud],
      calendario_agenda: [...db.calendario_agenda, evento],
      vehiculos: db.vehiculos.map((v) => v.id_vehiculo === vehiculoId ? { ...v, estado_actual: "apartado" } : v),
      notificaciones: [
        ...db.notificaciones,
        {
          id_notificacion: nextId(db.notificaciones, "id_notificacion"),
          id_usuario: 1,
          id_solicitud: id,
          titulo: "Nueva solicitud de vehículo",
          mensaje: `${user.nombre} creó una solicitud para ${destino}.`,
          tipo_notificacion: "recordatorio",
          estado_lectura: "no_leida",
          fecha_envio: todayISO(),
        },
      ],
    });
    clearForm();
  };

  const decideRequest = (solicitud: SolicitudVehiculo, decision: "aprobada" | "rechazada") => {
    if (decision === "aprobada") {
      const approvalConflicts = findSolicitudConflicts(db, solicitud, solicitud.id_solicitud).filter((conflict) => conflict.estado_solicitud === "aprobada");
      if (approvalConflicts.length > 0) {
        setFormError("No se puede aprobar: ya existe un viaje aprobado que empalma con ese solicitante o vehículo.");
        return;
      }
    }
    const chofer = roleUsers(db, "Chofer")[0];
    const salidaId = nextId(db.salidas, "id_salida");
    const updatedSolicitud: SolicitudVehiculo = { ...solicitud, estado_solicitud: decision };
    const updatedEvent = syncSolicitudEvent(db, updatedSolicitud);
    const next: SistemaVehicularDB = {
      ...db,
      solicitudes_vehiculo: db.solicitudes_vehiculo.map((s) => s.id_solicitud === solicitud.id_solicitud ? updatedSolicitud : s),
      aprobaciones: [
        ...db.aprobaciones,
        {
          id_aprobacion: nextId(db.aprobaciones, "id_aprobacion"),
          id_solicitud: solicitud.id_solicitud,
          id_administrador: user.id_usuario,
          decision,
          fecha_decision: todayISO(),
          comentario: decision === "aprobada" ? "Aprobada desde prototipo." : "Rechazada desde prototipo.",
        },
      ],
      calendario_agenda: db.calendario_agenda.map((event) => event.id_solicitud === solicitud.id_solicitud ? updatedEvent : event),
      vehiculos: db.vehiculos.map((v) => v.id_vehiculo === solicitud.id_vehiculo ? { ...v, estado_actual: decision === "aprobada" ? "apartado" : "disponible" } : v),
      notificaciones: [
        ...db.notificaciones,
        {
          id_notificacion: nextId(db.notificaciones, "id_notificacion"),
          id_usuario: solicitud.id_solicitante,
          id_solicitud: solicitud.id_solicitud,
          titulo: decision === "aprobada" ? "Solicitud aprobada" : "Solicitud rechazada",
          mensaje: `Tu solicitud ${solicitud.id_solicitud} fue ${decision}.`,
          tipo_notificacion: decision === "aprobada" ? "aprobacion" : "rechazo",
          estado_lectura: "no_leida",
          fecha_envio: todayISO(),
        },
      ],
    };
    if (decision === "aprobada" && chofer && !db.salidas.some((s) => s.id_solicitud === solicitud.id_solicitud)) {
      next.salidas = [
        ...db.salidas,
        {
          id_salida: salidaId,
          id_solicitud: solicitud.id_solicitud,
          id_chofer: chofer.id_usuario,
          fecha_hora_salida_real: "",
          fecha_hora_regreso_real: "",
          kilometraje_inicial: byId(db.vehiculos, "id_vehiculo", solicitud.id_vehiculo)?.kilometraje_actual ?? 0,
          kilometraje_final: 0,
          combustible_inicial: byId(db.vehiculos, "id_vehiculo", solicitud.id_vehiculo)?.nivel_combustible_actual ?? 0,
          combustible_final: 0,
          estado_salida: "programada",
          observaciones: "Generada automaticamente al aprobar la solicitud.",
        },
      ];
    }
    setDB(next);
  };

  const deleteSolicitud = (solicitud: SolicitudVehiculo) => {
    const next: SistemaVehicularDB = {
      ...db,
      solicitudes_vehiculo: db.solicitudes_vehiculo.map((s) => s.id_solicitud === solicitud.id_solicitud ? { ...s, estado_solicitud: "cancelada", observaciones: "Solicitud cancelada/eliminada desde prototipo." } : s),
      calendario_agenda: db.calendario_agenda.map((event) => event.id_solicitud === solicitud.id_solicitud ? { ...event, estado_evento: "cancelado", color_evento: "#dc2626" } : event),
      salidas: db.salidas.map((salida) => salida.id_solicitud === solicitud.id_solicitud ? { ...salida, estado_salida: "cancelada" } : salida),
      vehiculos: db.vehiculos.map((vehiculo) => vehiculo.id_vehiculo === solicitud.id_vehiculo ? { ...vehiculo, estado_actual: "disponible" } : vehiculo),
      notificaciones: [
        ...db.notificaciones,
        {
          id_notificacion: nextId(db.notificaciones, "id_notificacion"),
          id_usuario: solicitud.id_solicitante,
          id_solicitud: solicitud.id_solicitud,
          titulo: "Solicitud cancelada",
          mensaje: `${solicitudFolio(solicitud.id_solicitud)} fue cancelada.`,
          tipo_notificacion: "cambio",
          estado_lectura: "no_leida",
          fecha_envio: todayISO(),
        },
      ],
    };
    setDB(next);
    if (detailId === solicitud.id_solicitud) setDetailId(null);
  };

  return (
    <div>
      <PageHeader title="Solicitudes de vehículo" sub="Crea, modifica, visualiza y cancela viajes solicitados." />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[420px_1fr]">
        {role !== "Chofer" ? (
          <Card>
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-base font-bold">{editingId ? `Editando ${solicitudFolio(editingId)}` : "Nueva solicitud"}</h2>
              {editingId ? <Button variant="ghost" onClick={clearForm}>Cancelar edición</Button> : null}
            </div>
            <form className="space-y-3" onSubmit={createRequest}>
              <Field label="Vehículo">
                <SelectInput value={vehiculoId} onChange={(event) => setVehiculoId(Number(event.target.value))}>
                  {db.vehiculos.map((v) => <option key={v.id_vehiculo} value={v.id_vehiculo}>{vehicleName(db, v.id_vehiculo)} - {estadoVehiculoText[v.estado_actual]}</option>)}
                </SelectInput>
              </Field>
              <Field label="Destino"><TextInput required value={destino} onChange={(event) => setDestino(event.target.value)} /></Field>
              <Field label="Ubicación para mapa"><TextInput required value={ubicacion} onChange={(event) => setUbicacion(event.target.value)} placeholder="Ej. Guadalajara, Jalisco, Mexico" /></Field>
              <Field label="Motivo"><TextArea required value={motivo} onChange={(event) => setMotivo(event.target.value)} /></Field>
              <Field label="Salida"><TextInput type="datetime-local" value={fechaSalida} onChange={(event) => setFechaSalida(event.target.value)} /></Field>
              <Field label="Regreso estimado"><TextInput type="datetime-local" value={fechaRegreso} onChange={(event) => setFechaRegreso(event.target.value)} /></Field>
              <Field label="Prioridad">
                <SelectInput value={prioridad} onChange={(event) => setPrioridad(event.target.value as "normal" | "urgente" | "prioritaria")}>
                  <option value="normal">Normal</option>
                  <option value="urgente">Urgente</option>
                  <option value="prioritaria">Prioritaria</option>
                </SelectInput>
              </Field>
              {!isValidRange(fechaSalida, fechaRegreso) ? <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">La llegada debe ser posterior a la salida.</p> : null}
              {hasOverlap ? (
                <div className="rounded-lg bg-orange-50 p-3 text-sm text-orange-800">
                  <p className="font-bold">Empalme detectado</p>
                  <p>No puedes registrar otro viaje el mismo día para el solicitante, ni usar un vehículo ocupado en ese horario.</p>
                  <p className="mt-1 text-xs">Conflicto: {conflicts.map((item) => solicitudFolio(item.id_solicitud)).join(", ")}</p>
                </div>
              ) : null}
              {formError ? <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">{formError}</p> : null}
              <Button type="submit" disabled={!isValidRange(fechaSalida, fechaRegreso) || hasOverlap}>{editingId ? "Guardar cambios" : "Guardar solicitud"}</Button>
            </form>
          </Card>
        ) : null}

        <Card>
          <h2 className="mb-4 text-base font-bold">{role === "Administrador" ? "Todas las solicitudes" : "Mis viajes solicitados"}</h2>
          <div className="space-y-3">
            {myRequests.map((solicitud) => (
              <div key={solicitud.id_solicitud} className="rounded-lg border border-border p-4 transition hover:border-primary/40 hover:shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-bold">{solicitudFolio(solicitud.id_solicitud)} · {solicitud.destino}</p>
                    <p className="text-sm text-muted-foreground">{userName(db, solicitud.id_solicitante)} · {vehicleName(db, solicitud.id_vehiculo)}</p>
                    <p className="text-sm text-muted-foreground">{formatDateTime(solicitud.fecha_hora_salida)} - {formatDateTime(solicitud.fecha_hora_regreso_estimada)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge value={solicitud.estado_solicitud} />
                    <Badge value={solicitud.prioridad} />
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => setDetailId(solicitud.id_solicitud)}>Ver detalle</Button>
                  {(role === "Administrador" || solicitud.id_solicitante === user.id_usuario) && !["rechazada", "cancelada"].includes(solicitud.estado_solicitud) ? (
                    <Button variant="ghost" onClick={() => editSolicitud(solicitud)}>Modificar</Button>
                  ) : null}
                  {(role === "Administrador" || solicitud.id_solicitante === user.id_usuario) && !["cancelada", "rechazada"].includes(solicitud.estado_solicitud) ? (
                    <Button variant="danger" onClick={() => deleteSolicitud(solicitud)}>Eliminar</Button>
                  ) : null}
                  {role === "Administrador" && ["pendiente", "modificada"].includes(solicitud.estado_solicitud) ? (
                    <>
                    <Button onClick={() => decideRequest(solicitud, "aprobada")}>
                      <CheckCircle className="h-4 w-4" /> Aprobar
                    </Button>
                    <Button variant="danger" onClick={() => decideRequest(solicitud, "rechazada")}>
                      <XCircle className="h-4 w-4" /> Rechazar
                    </Button>
                    </>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
      {selectedDetail ? (
        <Modal title={`${solicitudFolio(selectedDetail.id_solicitud)} · ${selectedDetail.destino}`} onClose={() => setDetailId(null)}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Solicitante</p>
              <p className="font-bold">{userName(db, selectedDetail.id_solicitante)}</p>
            </div>
            <div className="rounded-xl bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Vehículo</p>
              <p className="font-bold">{vehicleName(db, selectedDetail.id_vehiculo)}</p>
            </div>
            <div className="rounded-xl bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Salida</p>
              <p className="font-bold">{formatDateTime(selectedDetail.fecha_hora_salida)}</p>
            </div>
            <div className="rounded-xl bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Llegada estimada</p>
              <p className="font-bold">{formatDateTime(selectedDetail.fecha_hora_regreso_estimada)}</p>
            </div>
          </div>
          <div className="mt-4 rounded-xl border border-border p-4">
            <div className="mb-3 flex flex-wrap gap-2">
              <Badge value={selectedDetail.estado_solicitud} />
              <Badge value={selectedDetail.prioridad} />
            </div>
            <p className="text-sm text-muted-foreground">Motivo</p>
            <p className="font-medium">{selectedDetail.motivo_salida}</p>
            <p className="mt-3 text-sm text-muted-foreground">Observaciones</p>
            <p className="font-medium">{selectedDetail.observaciones || "Sin observaciones"}</p>
          </div>
          <div className="mt-4">
            <MiniMap query={selectedDetail.ubicacion_destino || selectedDetail.destino} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => editSolicitud(selectedDetail)}>Modificar</Button>
            <Button variant="danger" onClick={() => deleteSolicitud(selectedDetail)}>Eliminar</Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}

function Salidas({ db, setDB, user, role, onNeedBitacora }: { db: SistemaVehicularDB; setDB: (db: SistemaVehicularDB) => void; user: Usuario; role: RolNombre; onNeedBitacora: () => void }) {
  const [detailId, setDetailId] = useState<number | null>(null);
  const [kmFinal, setKmFinal] = useState("");
  const [combustibleFinal, setCombustibleFinal] = useState("");
  const [observacionesFinal, setObservacionesFinal] = useState("");
  const visible = role === "Administrador" ? db.salidas : db.salidas.filter((s) => s.id_chofer === user.id_usuario);
  const selectedSalida = detailId ? db.salidas.find((salida) => salida.id_salida === detailId) : null;
  const selectedSolicitud = selectedSalida ? byId(db.solicitudes_vehiculo, "id_solicitud", selectedSalida.id_solicitud) : null;

  const updateSalida = (salida: Salida, estado: "en_curso" | "finalizada") => {
    const solicitud = byId(db.solicitudes_vehiculo, "id_solicitud", salida.id_solicitud);
    const vehiculoId = solicitud?.id_vehiculo ?? 0;
    const parsedKmFinal = Number(kmFinal) || salida.kilometraje_inicial + 120;
    const parsedFuelFinal = Number(combustibleFinal) || Math.max(salida.combustible_inicial - 20, 0);
    setDB({
      ...db,
      salidas: db.salidas.map((s) =>
        s.id_salida === salida.id_salida
          ? {
              ...s,
              estado_salida: estado,
              fecha_hora_salida_real: estado === "en_curso" ? todayISO() : s.fecha_hora_salida_real,
              fecha_hora_regreso_real: estado === "finalizada" ? todayISO() : s.fecha_hora_regreso_real,
              kilometraje_final: estado === "finalizada" ? parsedKmFinal : s.kilometraje_final,
              combustible_final: estado === "finalizada" ? parsedFuelFinal : s.combustible_final,
              observaciones: estado === "finalizada" ? observacionesFinal || s.observaciones : s.observaciones,
            }
          : s,
      ),
      vehiculos: db.vehiculos.map((v) =>
        v.id_vehiculo === vehiculoId
          ? {
              ...v,
              estado_actual: estado === "en_curso" ? "en_uso" : "disponible",
              kilometraje_actual: estado === "finalizada" ? parsedKmFinal : v.kilometraje_actual,
              nivel_combustible_actual: estado === "finalizada" ? parsedFuelFinal : v.nivel_combustible_actual,
            }
          : v,
      ),
      notificaciones: estado === "finalizada"
        ? [
            ...db.notificaciones,
            {
              id_notificacion: nextId(db.notificaciones, "id_notificacion"),
              id_usuario: user.id_usuario,
              id_solicitud: solicitud?.id_solicitud ?? null,
              titulo: "Registra la bitácora del vehículo",
              mensaje: `Finalizaste ${salidaFolio(salida.id_salida)}. Registra gasolina final, condiciones y observaciones.`,
              tipo_notificacion: "recordatorio",
              estado_lectura: "no_leida",
              fecha_envio: todayISO(),
            },
          ]
        : db.notificaciones,
    });
    if (estado === "finalizada") {
      setKmFinal("");
      setCombustibleFinal("");
      setObservacionesFinal("");
      onNeedBitacora();
    }
  };

  const cancelSalida = (salida: Salida) => {
    const solicitud = byId(db.solicitudes_vehiculo, "id_solicitud", salida.id_solicitud);
    setDB({
      ...db,
      salidas: db.salidas.map((item) => item.id_salida === salida.id_salida ? { ...item, estado_salida: "cancelada" } : item),
      solicitudes_vehiculo: db.solicitudes_vehiculo.map((item) => item.id_solicitud === salida.id_solicitud ? { ...item, estado_solicitud: "cancelada" } : item),
      calendario_agenda: db.calendario_agenda.map((event) => event.id_solicitud === salida.id_solicitud ? { ...event, estado_evento: "cancelado", color_evento: "#dc2626" } : event),
      vehiculos: solicitud ? db.vehiculos.map((vehiculo) => vehiculo.id_vehiculo === solicitud.id_vehiculo ? { ...vehiculo, estado_actual: "disponible" } : vehiculo) : db.vehiculos,
    });
    setDetailId(null);
  };

  return (
    <div>
      <PageHeader title="Viajes / Salidas" sub="Control de salida real, regreso, kilometraje y combustible." />
      <div className="space-y-3">
        {visible.map((salida) => {
          const solicitud = byId(db.solicitudes_vehiculo, "id_solicitud", salida.id_solicitud);
          return (
            <Card key={salida.id_salida}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold">SAL-{String(salida.id_salida).padStart(3, "0")} · {solicitud?.destino ?? "Sin destino"}</h2>
                  <p className="text-sm text-muted-foreground">{solicitud ? vehicleName(db, solicitud.id_vehiculo) : "Sin vehículo"} · Chofer: {userName(db, salida.id_chofer)}</p>
                  <p className="text-sm text-muted-foreground">Salida real: {formatDateTime(salida.fecha_hora_salida_real)} · Regreso real: {formatDateTime(salida.fecha_hora_regreso_real)}</p>
                </div>
                <Badge value={salida.estado_salida} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => setDetailId(salida.id_salida)}>Ver detalle</Button>
                <Button disabled={salida.estado_salida !== "programada"} onClick={() => updateSalida(salida, "en_curso")}>Iniciar salida</Button>
                <Button variant="secondary" disabled={salida.estado_salida !== "en_curso"} onClick={() => setDetailId(salida.id_salida)}>Finalizar salida</Button>
                {role === "Administrador" && salida.estado_salida !== "cancelada" ? <Button variant="danger" onClick={() => cancelSalida(salida)}>Cancelar</Button> : null}
              </div>
            </Card>
          );
        })}
      </div>
      {selectedSalida ? (
        <Modal title={`${salidaFolio(selectedSalida.id_salida)} · ${selectedSolicitud?.destino ?? "Sin destino"}`} onClose={() => setDetailId(null)}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Chofer</p>
              <p className="font-bold">{userName(db, selectedSalida.id_chofer)}</p>
            </div>
            <div className="rounded-xl bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Vehículo</p>
              <p className="font-bold">{selectedSolicitud ? vehicleName(db, selectedSolicitud.id_vehiculo) : "Sin vehículo"}</p>
            </div>
            <div className="rounded-xl bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase text-muted-foreground">KM inicial / final</p>
              <p className="font-bold">{selectedSalida.kilometraje_inicial} / {selectedSalida.kilometraje_final || "Pendiente"}</p>
            </div>
            <div className="rounded-xl bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Combustible inicial / final</p>
              <p className="font-bold">{selectedSalida.combustible_inicial}% / {selectedSalida.combustible_final || "Pendiente"}%</p>
            </div>
          </div>
          <div className="mt-4 rounded-xl border border-border p-4">
            <Badge value={selectedSalida.estado_salida} />
            <p className="mt-3 text-sm text-muted-foreground">Observaciones</p>
            <p className="font-medium">{selectedSalida.observaciones || "Sin observaciones"}</p>
          </div>
          {selectedSolicitud ? <div className="mt-4"><MiniMap query={selectedSolicitud.ubicacion_destino || selectedSolicitud.destino} /></div> : null}
          {selectedSalida.estado_salida === "en_curso" ? (
            <div className="mt-4 rounded-xl border border-border p-4">
              <h3 className="mb-3 font-bold">Finalizar salida</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Kilometraje final"><TextInput type="number" value={kmFinal} onChange={(event) => setKmFinal(event.target.value)} /></Field>
                <Field label="Gasolina final (%)"><TextInput type="number" min={0} max={100} value={combustibleFinal} onChange={(event) => setCombustibleFinal(event.target.value)} /></Field>
              </div>
              <Field label="Observaciones de entrega"><TextArea value={observacionesFinal} onChange={(event) => setObservacionesFinal(event.target.value)} placeholder="Condiciones del vehículo, limpieza, detalles detectados..." /></Field>
              <div className="mt-3">
                <Button onClick={() => updateSalida(selectedSalida, "finalizada")}>Guardar entrega y pasar a bitácora</Button>
              </div>
            </div>
          ) : null}
        </Modal>
      ) : null}
    </div>
  );
}

function Combustible({ db, setDB, user, role }: { db: SistemaVehicularDB; setDB: (db: SistemaVehicularDB) => void; user: Usuario; role: RolNombre }) {
  const userTrips = role === "Administrador" ? db.salidas : db.salidas.filter((s) => s.id_chofer === user.id_usuario);
  const [salidaId, setSalidaId] = useState(userTrips[0]?.id_salida ?? 0);
  const [distancia, setDistancia] = useState(120);
  const [litros, setLitros] = useState(35);
  const [urgente, setUrgente] = useState(false);
  const [justificacion, setJustificacion] = useState("");
  const presupuesto = db.presupuesto_combustible[0];

  const createFuelRequest = (event: FormEvent) => {
    event.preventDefault();
    const salida = byId(db.salidas, "id_salida", salidaId);
    if (!salida) return;
    const solicitud: SolicitudCombustible = {
      id_solicitud_combustible: nextId(db.solicitudes_combustible, "id_solicitud_combustible"),
      id_solicitud: salida.id_solicitud,
      id_chofer: user.id_usuario,
      distancia_estimada_km: distancia,
      litros_solicitados: litros,
      monto_estimado: litros * 24,
      tipo_solicitud: urgente ? "urgente" : "normal",
      justificacion_urgente: urgente ? justificacion || "Solicitud urgente por comisión no programada." : "",
      estado_solicitud: "pendiente",
      fecha_solicitud: todayISO(),
    };
    setDB({
      ...db,
      solicitudes_combustible: [...db.solicitudes_combustible, solicitud],
      notificaciones: [
        ...db.notificaciones,
        {
          id_notificacion: nextId(db.notificaciones, "id_notificacion"),
          id_usuario: 1,
          id_solicitud: salida.id_solicitud,
          titulo: urgente ? "Solicitud urgente de combustible" : "Solicitud de combustible",
          mensaje: `${userName(db, user.id_usuario)} solicitó ${litros} litros para una salida.`,
          tipo_notificacion: urgente ? "alerta" : "recordatorio",
          estado_lectura: "no_leida",
          fecha_envio: todayISO(),
        },
      ],
    });
    setJustificacion("");
  };

  const approveFuel = (solicitud: SolicitudCombustible) => {
    const salida = byId(db.salidas, "id_salida", db.salidas.find((s) => s.id_solicitud === solicitud.id_solicitud)?.id_salida ?? 0);
    const vehicleId = byId(db.solicitudes_vehiculo, "id_solicitud", solicitud.id_solicitud)?.id_vehiculo ?? 0;
    setDB({
      ...db,
      solicitudes_combustible: db.solicitudes_combustible.map((s) => s.id_solicitud_combustible === solicitud.id_solicitud_combustible ? { ...s, estado_solicitud: "aprobada" } : s),
      cargas_combustible: [
        ...db.cargas_combustible,
        {
          id_carga: nextId(db.cargas_combustible, "id_carga"),
          id_solicitud_combustible: solicitud.id_solicitud_combustible,
          id_vehiculo: vehicleId,
          id_presupuesto: presupuesto?.id_presupuesto ?? 1,
          litros_cargados: solicitud.litros_solicitados,
          costo_total: solicitud.monto_estimado,
          kilometraje_al_cargar: salida?.kilometraje_inicial ?? 0,
          fecha_carga: todayISO(),
          observaciones: "Carga generada al aprobar combustible.",
        },
      ],
      presupuesto_combustible: db.presupuesto_combustible.map((p) =>
        p.id_presupuesto === presupuesto?.id_presupuesto
          ? { ...p, monto_usado: p.monto_usado + solicitud.monto_estimado, monto_disponible: p.monto_disponible - solicitud.monto_estimado }
          : p,
      ),
    });
  };

  return (
    <div>
      <PageHeader title="Combustible" sub="Solicitudes, presupuesto y cargas registradas." />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[420px_1fr]">
        <Card>
          <h2 className="mb-4 text-base font-bold">Solicitar combustible</h2>
          <form className="space-y-3" onSubmit={createFuelRequest}>
            <Field label="Salida relacionada">
              <SelectInput value={salidaId} onChange={(event) => setSalidaId(Number(event.target.value))}>
                {userTrips.map((s) => <option key={s.id_salida} value={s.id_salida}>SAL-{s.id_salida} · {byId(db.solicitudes_vehiculo, "id_solicitud", s.id_solicitud)?.destino}</option>)}
              </SelectInput>
            </Field>
            <Field label="Distancia estimada km"><TextInput type="number" value={distancia} onChange={(event) => setDistancia(Number(event.target.value))} /></Field>
            <Field label="Litros solicitados"><TextInput type="number" value={litros} onChange={(event) => setLitros(Number(event.target.value))} /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={urgente} onChange={(event) => setUrgente(event.target.checked)} /> Urgente</label>
            {urgente ? <Field label="Justificación urgente"><TextArea value={justificacion} onChange={(event) => setJustificacion(event.target.value)} placeholder="Comisión imprevista, salida prioritaria, evento de última hora..." /></Field> : null}
            <Button type="submit">Guardar solicitud</Button>
          </form>
        </Card>
        <Card>
          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Metric title="Asignado" value={`$${presupuesto?.monto_asignado.toLocaleString() ?? 0}`} icon={Fuel} />
            <Metric title="Usado" value={`$${presupuesto?.monto_usado.toLocaleString() ?? 0}`} icon={Fuel} />
            <Metric title="Disponible" value={`$${presupuesto?.monto_disponible.toLocaleString() ?? 0}`} icon={Fuel} />
          </div>
          <h2 className="mb-3 text-base font-bold">Solicitudes de combustible</h2>
          <div className="space-y-3">
            {db.solicitudes_combustible.map((solicitud) => (
              <div key={solicitud.id_solicitud_combustible} className="rounded-lg border border-border p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">COMB-{solicitud.id_solicitud_combustible} · {solicitud.litros_solicitados} L · ${solicitud.monto_estimado}</p>
                  <Badge value={solicitud.estado_solicitud} />
                </div>
                <p className="text-sm text-muted-foreground">Chofer: {userName(db, solicitud.id_chofer)} · Tipo: {solicitud.tipo_solicitud}</p>
                {role === "Administrador" && solicitud.estado_solicitud === "pendiente" ? <Button onClick={() => approveFuel(solicitud)}>Aprobar y registrar carga</Button> : null}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Bitacora({ db, setDB, user }: { db: SistemaVehicularDB; setDB: (db: SistemaVehicularDB) => void; user: Usuario }) {
  const trips = db.salidas.filter((s) => s.id_chofer === user.id_usuario || roleFor(db, user) === "Administrador");
  const [salidaId, setSalidaId] = useState(trips[0]?.id_salida ?? 0);
  const [tipo, setTipo] = useState<"recepcion" | "entrega">("entrega");
  const [observaciones, setObservaciones] = useState("");

  const save = (event: FormEvent) => {
    event.preventDefault();
    const salida = byId(db.salidas, "id_salida", salidaId);
    const solicitud = salida ? byId(db.solicitudes_vehiculo, "id_solicitud", salida.id_solicitud) : null;
    const bitacora: BitacoraVehiculo = {
      id_bitacora: nextId(db.bitacora_vehiculo, "id_bitacora"),
      id_salida: salidaId,
      id_vehiculo: solicitud?.id_vehiculo ?? 0,
      id_usuario_registra: user.id_usuario,
      tipo_registro: tipo,
      fecha_registro: todayISO(),
      kilometraje: salida?.kilometraje_inicial ?? 0,
      nivel_combustible: salida?.combustible_inicial ?? 0,
      estado_limpieza: "limpio",
      condiciones_fisicas: "Sin daños visibles registrados en prototipo.",
      observaciones,
    };
    setDB({ ...db, bitacora_vehiculo: [...db.bitacora_vehiculo, bitacora] });
    setObservaciones("");
  };

  return (
    <div>
      <PageHeader title="Bitácora" sub="Entrega y recepción del vehículo." />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[420px_1fr]">
        <Card>
          <form className="space-y-3" onSubmit={save}>
            <Field label="Salida"><SelectInput value={salidaId} onChange={(event) => setSalidaId(Number(event.target.value))}>{trips.map((s) => <option key={s.id_salida} value={s.id_salida}>SAL-{s.id_salida}</option>)}</SelectInput></Field>
            <Field label="Tipo"><SelectInput value={tipo} onChange={(event) => setTipo(event.target.value as "recepcion" | "entrega")}><option value="entrega">Entrega</option><option value="recepcion">Recepción</option></SelectInput></Field>
            <Field label="Observaciones"><TextArea value={observaciones} onChange={(event) => setObservaciones(event.target.value)} /></Field>
            <Button type="submit">Guardar bitácora</Button>
          </form>
        </Card>
        <Card>
          <h2 className="mb-3 text-base font-bold">Registros</h2>
          <div className="space-y-3">
            {db.bitacora_vehiculo.map((b) => <div key={b.id_bitacora} className="rounded-lg border border-border p-3 text-sm"><p className="font-bold">{b.tipo_registro} · {vehicleName(db, b.id_vehiculo)}</p><p className="text-muted-foreground">{formatDateTime(b.fecha_registro)} · {b.observaciones}</p></div>)}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Fallas({ db, setDB, user, role }: { db: SistemaVehicularDB; setDB: (db: SistemaVehicularDB) => void; user: Usuario; role: RolNombre }) {
  const [vehiculoId, setVehiculoId] = useState(db.vehiculos[0]?.id_vehiculo ?? 1);
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [urgencia, setUrgencia] = useState<"bajo" | "medio" | "alto" | "critico">("medio");

  const save = (event: FormEvent) => {
    event.preventDefault();
    const falla: ReporteFalla = {
      id_reporte_falla: nextId(db.reportes_fallas, "id_reporte_falla"),
      id_vehiculo: vehiculoId,
      id_usuario_reporta: user.id_usuario,
      id_salida: 0,
      titulo,
      descripcion,
      nivel_urgencia: urgencia,
      estado_reporte: "pendiente",
      fecha_reporte: todayISO(),
    };
    setDB({ ...db, reportes_fallas: [...db.reportes_fallas, falla] });
    setTitulo("");
    setDescripcion("");
  };

  const changeStatus = (falla: ReporteFalla, estado: ReporteFalla["estado_reporte"]) => {
    setDB({ ...db, reportes_fallas: db.reportes_fallas.map((f) => f.id_reporte_falla === falla.id_reporte_falla ? { ...f, estado_reporte: estado } : f) });
  };

  return (
    <div>
      <PageHeader title="Fallas" sub="Reporte y seguimiento de fallas." />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[420px_1fr]">
        <Card>
          <h2 className="mb-4 text-base font-bold">Reportar falla</h2>
          <form className="space-y-3" onSubmit={save}>
            <Field label="Vehículo"><SelectInput value={vehiculoId} onChange={(event) => setVehiculoId(Number(event.target.value))}>{db.vehiculos.map((v) => <option key={v.id_vehiculo} value={v.id_vehiculo}>{vehicleName(db, v.id_vehiculo)}</option>)}</SelectInput></Field>
            <Field label="Título"><TextInput required value={titulo} onChange={(event) => setTitulo(event.target.value)} /></Field>
            <Field label="Descripción"><TextArea required value={descripcion} onChange={(event) => setDescripcion(event.target.value)} /></Field>
            <Field label="Urgencia"><SelectInput value={urgencia} onChange={(event) => setUrgencia(event.target.value as "bajo" | "medio" | "alto" | "critico")}><option value="bajo">Bajo</option><option value="medio">Medio</option><option value="alto">Alto</option><option value="critico">Crítico</option></SelectInput></Field>
            <Button type="submit">Guardar reporte</Button>
          </form>
        </Card>
        <Card>
          <h2 className="mb-4 text-base font-bold">Reportes registrados</h2>
          <div className="space-y-3">
            {db.reportes_fallas.map((falla) => (
              <div key={falla.id_reporte_falla} className="rounded-lg border border-border p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">{falla.titulo}</p>
                  <Badge value={falla.estado_reporte} />
                </div>
                <p className="text-sm text-muted-foreground">{vehicleName(db, falla.id_vehiculo)} · Urgencia: {falla.nivel_urgencia}</p>
                <p className="text-sm">{falla.descripcion}</p>
                {role === "Administrador" ? <div className="mt-3 flex flex-wrap gap-2"><Button variant="secondary" onClick={() => changeStatus(falla, "en_proceso")}>En proceso</Button><Button onClick={() => changeStatus(falla, "atendido")}>Atendido</Button><Button variant="ghost" onClick={() => changeStatus(falla, "cerrado")}>Cerrar</Button></div> : null}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function MantenimientoView({ db }: { db: SistemaVehicularDB }) {
  return (
    <div>
      <PageHeader title="Mantenimiento" sub="Servicios preventivos y correctivos registrados." />
      <div className="space-y-3">
        {db.mantenimientos.map((m) => (
          <Card key={m.id_mantenimiento}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold">{m.descripcion}</p>
                <p className="text-sm text-muted-foreground">{vehicleName(db, m.id_vehiculo)} · Próximo km: {m.proximo_kilometraje_servicio.toLocaleString()}</p>
              </div>
              <Badge value={m.estado} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Reportes({ db, setDB, user }: { db: SistemaVehicularDB; setDB: (db: SistemaVehicularDB) => void; user: Usuario }) {
  const generate = () => {
    setDB({
      ...db,
      reportes_administrativos: [
        ...db.reportes_administrativos,
        {
          id_reporte: nextId(db.reportes_administrativos, "id_reporte"),
          id_administrador: user.id_usuario,
          tipo_reporte: "uso_vehiculos",
          fecha_inicio: "2026-05-01",
          fecha_fin: "2026-05-31",
          fecha_generacion: todayISO(),
          descripcion: "Reporte de uso generado desde el prototipo.",
        },
      ],
    });
  };

  return (
    <div>
      <PageHeader title="Reportes" sub="Reportes administrativos exportables en JSON." actions={<Button onClick={generate}>Generar reporte</Button>} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Metric title="Solicitudes" value={db.solicitudes_vehiculo.length} icon={ClipboardList} />
        <Metric title="Cargas" value={db.cargas_combustible.length} icon={Fuel} />
        <Metric title="Fallas" value={db.reportes_fallas.length} icon={AlertTriangle} />
      </div>
      <Card className="mt-5">
        <h2 className="mb-3 text-base font-bold">Historial de reportes</h2>
        {db.reportes_administrativos.map((r) => <p key={r.id_reporte} className="border-b border-border py-2 text-sm last:border-0">{r.descripcion} · {formatDateTime(r.fecha_generacion)}</p>)}
      </Card>
    </div>
  );
}

function Usuarios({ db, setDB }: { db: SistemaVehicularDB; setDB: (db: SistemaVehicularDB) => void }) {
  const toggle = (usuario: Usuario) => {
    setDB({ ...db, usuarios: db.usuarios.map((u) => u.id_usuario === usuario.id_usuario ? { ...u, estado: u.estado === "activo" ? "inactivo" : "activo" } : u) });
  };

  return (
    <div>
      <PageHeader title="Usuarios y roles" sub="Administración simple de usuarios del prototipo." />
      <div className="space-y-3">
        {db.usuarios.map((usuario) => (
          <Card key={usuario.id_usuario}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold">{usuario.nombre} {usuario.apellido}</p>
                <p className="text-sm text-muted-foreground">{usuario.correo} · {roleFor(db, usuario)} · {usuario.departamento}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge value={usuario.estado} />
                <Button variant="secondary" onClick={() => toggle(usuario)}>{usuario.estado === "activo" ? "Desactivar" : "Activar"}</Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Configuracion({ db, setDB, role }: { db: SistemaVehicularDB; setDB: (db: SistemaVehicularDB) => void; role: RolNombre }) {
  const reset = () => {
    const fresh = resetDB();
    setDB(fresh);
  };

  return (
    <div>
      <PageHeader title="Configuración" sub="Datos locales del prototipo." />
      <Card>
        {role === "Administrador" ? (
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => downloadDB(db)}>
              <Download className="h-4 w-4" /> Descargar JSON actual
            </Button>
            <Button variant="secondary" onClick={reset}>
              <RefreshCw className="h-4 w-4" /> Restaurar datos iniciales
            </Button>
          </div>
        ) : (
          <div className="rounded-lg bg-muted/60 p-3 text-sm text-muted-foreground">
            Solo el administrador puede exportar o restaurar los datos del prototipo.
          </div>
        )}
        <p className="mt-4 text-sm text-muted-foreground">
          Los cambios se guardan en localStorage del navegador. El archivo JSON de `src/data` funciona como semilla inicial del prototipo.
        </p>
      </Card>
    </div>
  );
}

export default function App() {
  const [db, setDB] = useState<SistemaVehicularDB>(() => getInitialDB());
  const [screen, setScreen] = useState<Pantalla>("public-calendar");
  const [selectedDate, setSelectedDate] = useState("2026-05-22");
  const [currentUser, setCurrentUser] = useState<Usuario | null>(null);

  if (screen === "public-calendar") {
    return <PublicCalendar db={db} selectedDate={selectedDate} onPick={setSelectedDate} onLogin={() => setScreen("login")} />;
  }

  if (screen === "login") {
    return (
      <LoginView
        db={db}
        selectedDate={selectedDate}
        onBack={() => setScreen("public-calendar")}
        onLogin={(user) => {
          setCurrentUser(user);
          setScreen("app");
        }}
      />
    );
  }

  if (!currentUser) {
    setScreen("login");
    return null;
  }

  return (
    <AppShell
      db={db}
      setDB={setDB}
      user={currentUser}
      selectedDate={selectedDate}
      setSelectedDate={setSelectedDate}
      onLogout={() => {
        setCurrentUser(null);
        setScreen("public-calendar");
      }}
    />
  );
}
