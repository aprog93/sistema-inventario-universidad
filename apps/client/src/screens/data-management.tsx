'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Pencil, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { catalogService, equipmentService, type Area, type Category, type Equipment, type Location } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type EstadoVista = 'cargando' | 'exito' | 'error';

interface FormularioEquipo {
  inventory_number: string;
  name: string;
  description: string;
  serial_number: string;
  category_id: string;
  area_id: string;
  location_id: string;
}

const formularioInicial: FormularioEquipo = {
  inventory_number: '',
  name: '',
  description: '',
  serial_number: '',
  category_id: '',
  area_id: '',
  location_id: '',
};

const areaTipoLabel: Record<'DEPARTMENT' | 'LAB', string> = {
  DEPARTMENT: 'Departamento',
  LAB: 'Laboratorio',
};

const estadoColor: Record<Equipment['status'], string> = {
  OPERATIONAL: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  DEFECTIVE: 'bg-red-100 text-red-700 border-red-200',
  UNDER_REPAIR: 'bg-amber-100 text-amber-700 border-amber-200',
  ON_LOAN: 'bg-blue-100 text-blue-700 border-blue-200',
  DECOMMISSIONED: 'bg-slate-100 text-slate-700 border-slate-200',
};

const estadoLabel: Record<Equipment['status'], string> = {
  OPERATIONAL: 'Operativo',
  DEFECTIVE: 'Defectuoso',
  UNDER_REPAIR: 'En reparación',
  ON_LOAN: 'Prestado',
  DECOMMISSIONED: 'Descomisionado',
};

export function DataManagement() {
  const [estado, setEstado] = useState<EstadoVista>('cargando');
  const [equipos, setEquipos] = useState<Equipment[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [categorias, setCategorias] = useState<Category[]>([]);
  const [ubicaciones, setUbicaciones] = useState<Location[]>([]);
  const [paginaActual, setPaginaActual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [busqueda, setBusqueda] = useState('');
  const [areaFiltro, setAreaFiltro] = useState('todos');
  const [estadoFiltro, setEstadoFiltro] = useState('todos');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [equipoEditando, setEquipoEditando] = useState<Equipment | null>(null);
  const [formulario, setFormulario] = useState<FormularioEquipo>(formularioInicial);

  const cargarCatalogos = useCallback(async () => {
    const [areasData, categoriasData, ubicacionesData] = await Promise.all([
      catalogService.getAreas(),
      catalogService.getCategories(),
      catalogService.getLocations(),
    ]);

    setAreas(areasData);
    setCategorias(categoriasData);
    setUbicaciones(ubicacionesData);
  }, []);

  const cargarEquipos = useCallback(async () => {
    try {
      setEstado('cargando');
      const respuesta = await equipmentService.getAll({
        page: paginaActual,
        limit: 10,
        search: busqueda || undefined,
        areaId: areaFiltro !== 'todos' ? areaFiltro : undefined,
        status: estadoFiltro !== 'todos' ? estadoFiltro : undefined,
      });

      setEquipos(respuesta.data);
      setTotalPaginas(Math.max(1, respuesta.meta.total_pages || 1));
      setEstado('exito');
    } catch (error) {
      console.error(error);
      setEstado('error');
      toast.error('No se pudo cargar el inventario');
    }
  }, [paginaActual, busqueda, areaFiltro, estadoFiltro]);

  useEffect(() => {
    void cargarCatalogos();
  }, [cargarCatalogos]);

  useEffect(() => {
    void cargarEquipos();
  }, [cargarEquipos]);

  const ubicacionesFiltradas = useMemo(() => {
    if (!formulario.area_id) return ubicaciones;
    return ubicaciones.filter((ubicacion) => ubicacion.area_id === formulario.area_id);
  }, [ubicaciones, formulario.area_id]);

  const abrirAlta = () => {
    setEquipoEditando(null);
    setFormulario(formularioInicial);
    setModalAbierto(true);
  };

  const abrirEdicion = (equipo: Equipment) => {
    setEquipoEditando(equipo);
    setFormulario({
      inventory_number: equipo.inventory_number,
      name: equipo.name,
      description: equipo.description || '',
      serial_number: equipo.serial_number || '',
      category_id: equipo.category_id,
      area_id: equipo.area_id || '',
      location_id: equipo.location_id || '',
    });
    setModalAbierto(true);
  };

  const guardarEquipo = async () => {
    if (!formulario.name || !formulario.category_id || !formulario.area_id || !formulario.inventory_number) {
      toast.error('Completá número de inventario, nombre, categoría y área.');
      return;
    }

    try {
      setGuardando(true);
      if (equipoEditando) {
        await equipmentService.update(equipoEditando.id, {
          name: formulario.name,
          description: formulario.description || undefined,
          serial_number: formulario.serial_number || undefined,
          category_id: formulario.category_id,
          area_id: formulario.area_id,
          location_id: formulario.location_id || undefined,
        });
        toast.success('Equipo actualizado correctamente');
      } else {
        await equipmentService.create({
          inventory_number: formulario.inventory_number,
          name: formulario.name,
          description: formulario.description || undefined,
          serial_number: formulario.serial_number || undefined,
          category_id: formulario.category_id,
          area_id: formulario.area_id,
          location_id: formulario.location_id || undefined,
        });
        toast.success('Equipo creado correctamente');
      }

      setModalAbierto(false);
      setFormulario(formularioInicial);
      await cargarEquipos();
    } catch (error) {
      console.error(error);
      toast.error('No se pudo guardar el equipo');
    } finally {
      setGuardando(false);
    }
  };

  const eliminarEquipo = async (equipo: Equipment) => {
    try {
      await equipmentService.decommission(equipo.id, 'Descomisionado desde la interfaz de inventario');
      toast.success('Equipo descomisionado');
      await cargarEquipos();
    } catch (error) {
      console.error(error);
      toast.error('No se pudo descomisionar el equipo');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-ds-text">Gestión de equipos</h1>
          <p className="mt-1 text-sm text-ds-text-secondary">
            Administrá el inventario tecnológico de la universidad.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => void cargarEquipos()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Actualizar
          </Button>
          <Button onClick={abrirAlta}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo equipo
          </Button>
        </div>
      </div>

      <Card className="border-ds-border bg-white">
        <CardContent className="grid gap-3 p-4 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ds-text-muted" />
            <Input
              value={busqueda}
              onChange={(event) => {
                setPaginaActual(1);
                setBusqueda(event.target.value);
              }}
              placeholder="Buscar por número de inventario, nombre o serie"
              className="pl-9"
            />
          </div>

          <Select value={areaFiltro} onValueChange={(value) => {
            setPaginaActual(1);
            setAreaFiltro(value);
          }}>
            <SelectTrigger>
              <SelectValue placeholder="Área" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todas las áreas</SelectItem>
              {areas.map((area) => (
                <SelectItem key={area.id} value={area.id}>{area.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={estadoFiltro} onValueChange={(value) => {
            setPaginaActual(1);
            setEstadoFiltro(value);
          }}>
            <SelectTrigger>
              <SelectValue placeholder="Estado" />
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
              <h3 className="text-lg font-semibold text-ds-text">No se pudo cargar el inventario</h3>
              <p className="text-sm text-ds-text-secondary">Probá nuevamente cuando el backend esté disponible.</p>
            </div>
            <Button variant="outline" onClick={() => void cargarEquipos()}>Reintentar</Button>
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
            <CardTitle className="text-base">Inventario</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>N° inventario</TableHead>
                  <TableHead>Equipo</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead>Área</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {equipos.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-10 text-center text-ds-text-secondary">
                      No hay equipos para mostrar con los filtros actuales.
                    </TableCell>
                  </TableRow>
                ) : (
                  equipos.map((equipo) => (
                    <TableRow key={equipo.id}>
                      <TableCell className="font-mono text-xs">{equipo.inventory_number}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium text-ds-text">{equipo.name}</p>
                          {equipo.serial_number && <p className="text-xs text-ds-text-muted">Serie: {equipo.serial_number}</p>}
                        </div>
                      </TableCell>
                      <TableCell>{equipo.category?.name || '—'}</TableCell>
                      <TableCell>{equipo.area?.name || '—'}</TableCell>
                      <TableCell>{equipo.area ? areaTipoLabel[equipo.area.type] : '—'}</TableCell>
                      <TableCell>
                        <span className={`inline-flex rounded-full border px-2 py-1 text-xs font-medium ${estadoColor[equipo.status]}`}>
                          {estadoLabel[equipo.status]}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => abrirEdicion(equipo)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => void eliminarEquipo(equipo)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            <div className="flex items-center justify-between">
              <p className="text-sm text-ds-text-secondary">Página {paginaActual} de {totalPaginas}</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={paginaActual <= 1} onClick={() => setPaginaActual((actual) => actual - 1)}>
                  Anterior
                </Button>
                <Button variant="outline" size="sm" disabled={paginaActual >= totalPaginas} onClick={() => setPaginaActual((actual) => actual + 1)}>
                  Siguiente
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={modalAbierto} onOpenChange={setModalAbierto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{equipoEditando ? 'Editar equipo' : 'Nuevo equipo'}</DialogTitle>
            <DialogDescription>
              {equipoEditando ? 'Actualizá los datos principales del equipo.' : 'Completá la información para registrar un nuevo activo.'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="inventory_number">Número de inventario</Label>
              <Input
                id="inventory_number"
                value={formulario.inventory_number}
                disabled={Boolean(equipoEditando)}
                onChange={(event) => setFormulario((prev) => ({ ...prev, inventory_number: event.target.value }))}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="name">Nombre</Label>
              <Input id="name" value={formulario.name} onChange={(event) => setFormulario((prev) => ({ ...prev, name: event.target.value }))} />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Descripción</Label>
              <Input id="description" value={formulario.description} onChange={(event) => setFormulario((prev) => ({ ...prev, description: event.target.value }))} />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="serial_number">Número de serie</Label>
              <Input id="serial_number" value={formulario.serial_number} onChange={(event) => setFormulario((prev) => ({ ...prev, serial_number: event.target.value }))} />
            </div>

            <div className="grid gap-2 md:grid-cols-2">
              <div className="grid gap-2">
                <Label>Categoría</Label>
                <Select value={formulario.category_id || undefined} onValueChange={(value) => setFormulario((prev) => ({ ...prev, category_id: value }))}>
                  <SelectTrigger><SelectValue placeholder="Seleccioná una categoría" /></SelectTrigger>
                  <SelectContent>
                    {categorias.map((categoria) => (
                      <SelectItem key={categoria.id} value={categoria.id}>{categoria.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label>Área</Label>
                <Select value={formulario.area_id || undefined} onValueChange={(value) => setFormulario((prev) => ({ ...prev, area_id: value, location_id: '' }))}>
                  <SelectTrigger><SelectValue placeholder="Seleccioná un área" /></SelectTrigger>
                  <SelectContent>
                    {areas.map((area) => (
                      <SelectItem key={area.id} value={area.id}>{area.name} · {areaTipoLabel[area.type]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-2">
              <Label>Ubicación</Label>
              <Select value={formulario.location_id || 'sin-ubicacion'} onValueChange={(value) => setFormulario((prev) => ({ ...prev, location_id: value === 'sin-ubicacion' ? '' : value }))}>
                <SelectTrigger><SelectValue placeholder="Seleccioná una ubicación" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sin-ubicacion">Sin ubicación</SelectItem>
                  {ubicacionesFiltradas.map((ubicacion) => (
                    <SelectItem key={ubicacion.id} value={ubicacion.id}>{ubicacion.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setModalAbierto(false)}>Cancelar</Button>
            <Button onClick={() => void guardarEquipo()} disabled={guardando}>
              {guardando ? 'Guardando...' : equipoEditando ? 'Guardar cambios' : 'Crear equipo'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
