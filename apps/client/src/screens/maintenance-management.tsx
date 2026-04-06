'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, ClipboardList, Play, Plus, RefreshCw, UserCog, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/components/auth/auth-provider';
import { catalogService, equipmentService, maintenanceService, usersService, type Area, type Equipment, type MaintenanceRequest, type UserSummary } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type EstadoVista = 'cargando' | 'exito' | 'error';

interface FormularioSolicitud {
  equipment_id: string;
  type: 'PREVENTIVE' | 'CORRECTIVE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
}

const formularioInicial: FormularioSolicitud = {
  equipment_id: '',
  type: 'CORRECTIVE',
  priority: 'MEDIUM',
  description: '',
};

const estadoLabel: Record<MaintenanceRequest['status'], string> = {
  PENDING: 'Pendiente',
  APPROVED: 'Aprobado',
  ASSIGNED: 'Asignado',
  IN_PROGRESS: 'En progreso',
  COMPLETED: 'Completado',
  CANCELLED: 'Cancelado',
  REJECTED: 'Rechazado',
};

export function MaintenanceManagement() {
  const { user } = useAuth();
  const [estado, setEstado] = useState<EstadoVista>('cargando');
  const [solicitudes, setSolicitudes] = useState<MaintenanceRequest[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [equipos, setEquipos] = useState<Equipment[]>([]);
  const [usuarios, setUsuarios] = useState<UserSummary[]>([]);
  const [areaFiltro, setAreaFiltro] = useState('todas');
  const [estadoFiltro, setEstadoFiltro] = useState('todos');
  const [modalSolicitud, setModalSolicitud] = useState(false);
  const [modalAsignacion, setModalAsignacion] = useState(false);
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState<MaintenanceRequest | null>(null);
  const [tecnicoAsignado, setTecnicoAsignado] = useState('');
  const [descripcionCierre, setDescripcionCierre] = useState('Trabajo realizado correctamente');
  const [formulario, setFormulario] = useState<FormularioSolicitud>(formularioInicial);

  const cargarBase = useCallback(async () => {
    try {
      setEstado('cargando');

      const [areasData, equiposData, usuariosData, solicitudesData] = await Promise.all([
        catalogService.getAreas(),
        equipmentService.getAll({ page: 1, limit: 200 }),
        usersService.getAll(1, 200),
        maintenanceService.getAll({
          areaId:
            areaFiltro !== 'todas'
              ? areaFiltro
              : user?.role?.name === 'DEPT_HEAD' || user?.role?.name === 'LAB_TECH'
                ? user.area_id || undefined
                : undefined,
          assignedTo: user?.role?.name === 'TECH' ? user.id : undefined,
          status: estadoFiltro !== 'todos' ? estadoFiltro : undefined,
        }),
      ]);

      setAreas(areasData);
      setEquipos(equiposData.data);
      setUsuarios(usuariosData.data);
      setSolicitudes(solicitudesData);
      setEstado('exito');
    } catch (error) {
      console.error(error);
      setEstado('error');
      toast.error('No se pudo cargar la gestión de mantenimiento');
    }
  }, [areaFiltro, estadoFiltro, user]);

  useEffect(() => {
    void cargarBase();
  }, [cargarBase]);

  const tecnicos = useMemo(() => usuarios.filter((usuario) => usuario.role?.name === 'TECH'), [usuarios]);

  const crearSolicitud = async () => {
    if (!user) {
      toast.error('Necesitás iniciar sesión para crear solicitudes.');
      return;
    }

    if (!formulario.equipment_id || !formulario.description) {
      toast.error('Completá equipo y descripción.');
      return;
    }

    try {
      await maintenanceService.create({ ...formulario, requested_by: user.id });
      toast.success('Solicitud de mantenimiento creada');
      setModalSolicitud(false);
      setFormulario(formularioInicial);
      await cargarBase();
    } catch (error) {
      console.error(error);
      toast.error('No se pudo crear la solicitud');
    }
  };

  const aprobar = async (solicitud: MaintenanceRequest) => {
    try {
      await maintenanceService.approve(solicitud.id);
      toast.success('Solicitud aprobada');
      await cargarBase();
    } catch (error) {
      console.error(error);
      toast.error('No se pudo aprobar la solicitud');
    }
  };

  const abrirAsignacion = (solicitud: MaintenanceRequest) => {
    setSolicitudSeleccionada(solicitud);
    setTecnicoAsignado('');
    setModalAsignacion(true);
  };

  const asignar = async () => {
    if (!solicitudSeleccionada || !tecnicoAsignado) {
      toast.error('Seleccioná un técnico.');
      return;
    }
    try {
      await maintenanceService.assign(solicitudSeleccionada.id, tecnicoAsignado);
      toast.success('Técnico asignado correctamente');
      setModalAsignacion(false);
      await cargarBase();
    } catch (error) {
      console.error(error);
      toast.error('No se pudo asignar el técnico');
    }
  };

  const iniciar = async (solicitud: MaintenanceRequest) => {
    try {
      await maintenanceService.start(solicitud.id);
      toast.success('Mantenimiento iniciado');
      await cargarBase();
    } catch (error) {
      console.error(error);
      toast.error('No se pudo iniciar el mantenimiento');
    }
  };

  const completar = async (solicitud: MaintenanceRequest) => {
    try {
      await maintenanceService.complete(solicitud.id, descripcionCierre);
      toast.success('Mantenimiento completado');
      await cargarBase();
    } catch (error) {
      console.error(error);
      toast.error('No se pudo completar el mantenimiento');
    }
  };

  const rechazar = async (solicitud: MaintenanceRequest) => {
    try {
      await maintenanceService.reject(solicitud.id, 'Solicitud rechazada desde la interfaz');
      toast.success('Solicitud rechazada');
      await cargarBase();
    } catch (error) {
      console.error(error);
      toast.error('No se pudo rechazar la solicitud');
    }
  };

  const cancelar = async (solicitud: MaintenanceRequest) => {
    try {
      await maintenanceService.cancel(solicitud.id);
      toast.success('Solicitud cancelada');
      await cargarBase();
    } catch (error) {
      console.error(error);
      toast.error('No se pudo cancelar la solicitud');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-ds-text">Mantenimiento</h1>
          <p className="mt-1 text-sm text-ds-text-secondary">
            Gestión contextual de solicitudes según el tipo de área y su responsable.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => void cargarBase()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Actualizar
          </Button>
          <Button onClick={() => setModalSolicitud(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nueva solicitud
          </Button>
        </div>
      </div>

      <Card className="border-ds-border bg-white">
        <CardContent className="grid gap-3 p-4 md:grid-cols-2">
          <Select value={areaFiltro} onValueChange={setAreaFiltro}>
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por área" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas las áreas</SelectItem>
              {areas.map((area) => (
                <SelectItem key={area.id} value={area.id}>{area.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={estadoFiltro} onValueChange={setEstadoFiltro}>
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los estados</SelectItem>
              {Object.entries(estadoLabel).map(([valor, etiqueta]) => (
                <SelectItem key={valor} value={valor}>{etiqueta}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {estado === 'error' && (
        <Card className="border-ds-border bg-white">
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <AlertCircle className="h-8 w-8 text-ds-danger" />
            <div>
              <h3 className="text-lg font-semibold text-ds-text">No se pudo cargar el mantenimiento</h3>
              <p className="text-sm text-ds-text-secondary">Verificá el backend y reintentá.</p>
            </div>
            <Button variant="outline" onClick={() => void cargarBase()}>Reintentar</Button>
          </CardContent>
        </Card>
      )}

      {estado === 'cargando' && (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      )}

      {estado === 'exito' && (
        <Card className="border-ds-border bg-white">
          <CardHeader>
            <CardTitle className="text-base">Solicitudes de mantenimiento</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Equipo</TableHead>
                  <TableHead>Área</TableHead>
                  <TableHead>Solicitante</TableHead>
                  <TableHead>Técnico</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {solicitudes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-10 text-center text-ds-text-secondary">
                      No hay solicitudes de mantenimiento.
                    </TableCell>
                  </TableRow>
                ) : (
                  solicitudes.map((solicitud) => (
                    <TableRow key={solicitud.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium text-ds-text">{solicitud.equipment?.name || '—'}</p>
                          <p className="text-xs text-ds-text-muted">{solicitud.equipment?.inventory_number || '—'}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {solicitud.equipment?.area?.name || '—'}
                        {solicitud.equipment?.area && (
                          <p className="text-xs text-ds-text-muted">
                            {solicitud.equipment.area.type === 'LAB' ? 'Laboratorio' : 'Departamento'}
                          </p>
                        )}
                      </TableCell>
                      <TableCell>
                        {solicitud.requester ? `${solicitud.requester.first_name} ${solicitud.requester.last_name}` : '—'}
                      </TableCell>
                      <TableCell>
                        {solicitud.assignee ? `${solicitud.assignee.first_name} ${solicitud.assignee.last_name}` : 'Sin asignar'}
                      </TableCell>
                      <TableCell>{estadoLabel[solicitud.status]}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-wrap justify-end gap-2">
                          {solicitud.status === 'PENDING' && (
                            <>
                              <Button variant="outline" size="sm" onClick={() => void aprobar(solicitud)}>
                                <CheckCircle2 className="mr-1 h-4 w-4" /> Aprobar
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => void rechazar(solicitud)}>
                                <XCircle className="mr-1 h-4 w-4" /> Rechazar
                              </Button>
                            </>
                          )}
                          {solicitud.status === 'APPROVED' && (
                            <Button variant="outline" size="sm" onClick={() => abrirAsignacion(solicitud)}>
                              <UserCog className="mr-1 h-4 w-4" /> Asignar
                            </Button>
                          )}
                          {solicitud.status === 'ASSIGNED' && (
                            <Button variant="outline" size="sm" onClick={() => void iniciar(solicitud)}>
                              <Play className="mr-1 h-4 w-4" /> Iniciar
                            </Button>
                          )}
                          {solicitud.status === 'IN_PROGRESS' && (
                            <Button variant="outline" size="sm" onClick={() => void completar(solicitud)}>
                              <CheckCircle2 className="mr-1 h-4 w-4" /> Completar
                            </Button>
                          )}
                          {['PENDING', 'APPROVED', 'ASSIGNED'].includes(solicitud.status) && (
                            <Button variant="ghost" size="sm" onClick={() => void cancelar(solicitud)}>
                              Cancelar
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Dialog open={modalSolicitud} onOpenChange={setModalSolicitud}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva solicitud de mantenimiento</DialogTitle>
            <DialogDescription>
              El solicitante debe coincidir con la responsabilidad contextual del área del equipo.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label>Equipo</Label>
               <Select value={formulario.equipment_id || undefined} onValueChange={(value) => setFormulario((prev) => ({ ...prev, equipment_id: value }))}>
                <SelectTrigger><SelectValue placeholder="Seleccioná un equipo" /></SelectTrigger>
                <SelectContent>
                  {equipos.map((equipo) => (
                    <SelectItem key={equipo.id} value={equipo.id}>{equipo.name} · {equipo.inventory_number}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>Solicitante</Label>
              <Input value={user ? `${user.first_name} ${user.last_name} · ${user.role?.name}` : 'Sin sesión'} disabled />
            </div>

            <div className="grid gap-2 md:grid-cols-2">
              <div className="grid gap-2">
                <Label>Tipo</Label>
                <Select value={formulario.type} onValueChange={(value: 'PREVENTIVE' | 'CORRECTIVE') => setFormulario((prev) => ({ ...prev, type: value }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CORRECTIVE">Correctivo</SelectItem>
                    <SelectItem value="PREVENTIVE">Preventivo</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label>Prioridad</Label>
                <Select value={formulario.priority} onValueChange={(value: FormularioSolicitud['priority']) => setFormulario((prev) => ({ ...prev, priority: value }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOW">Baja</SelectItem>
                    <SelectItem value="MEDIUM">Media</SelectItem>
                    <SelectItem value="HIGH">Alta</SelectItem>
                    <SelectItem value="CRITICAL">Crítica</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="maintenance-description">Descripción</Label>
              <Input id="maintenance-description" value={formulario.description} onChange={(event) => setFormulario((prev) => ({ ...prev, description: event.target.value }))} />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setModalSolicitud(false)}>Cancelar</Button>
            <Button onClick={() => void crearSolicitud()}>Crear solicitud</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={modalAsignacion} onOpenChange={setModalAsignacion}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Asignar técnico</DialogTitle>
            <DialogDescription>Seleccioná un usuario con rol TECH para ejecutar el mantenimiento.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label>Técnico</Label>
              <Select value={tecnicoAsignado || undefined} onValueChange={setTecnicoAsignado}>
                <SelectTrigger><SelectValue placeholder="Seleccioná un técnico" /></SelectTrigger>
                <SelectContent>
                  {tecnicos.map((usuario) => (
                    <SelectItem key={usuario.id} value={usuario.id}>{usuario.first_name} {usuario.last_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="descripcion-cierre">Descripción por defecto para cierre</Label>
              <Input id="descripcion-cierre" value={descripcionCierre} onChange={(event) => setDescripcionCierre(event.target.value)} />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setModalAsignacion(false)}>Cancelar</Button>
            <Button onClick={() => void asignar()}>Asignar técnico</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
