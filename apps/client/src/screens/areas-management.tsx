'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Pencil, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { areasService, usersService, type Area, type UserSummary } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type EstadoVista = 'cargando' | 'exito' | 'error';
type TipoArea = 'DEPARTMENT' | 'LAB';

interface FormularioArea {
  name: string;
  code: string;
  description: string;
  type: TipoArea;
  parent_id: string;
  responsible_user_id: string;
}

const formularioInicial: FormularioArea = {
  name: '',
  code: '',
  description: '',
  type: 'DEPARTMENT',
  parent_id: '',
  responsible_user_id: '',
};

const tipoLabel: Record<TipoArea, string> = {
  DEPARTMENT: 'Departamento',
  LAB: 'Laboratorio',
};

export function AreasManagement() {
  const [estado, setEstado] = useState<EstadoVista>('cargando');
  const [areas, setAreas] = useState<Area[]>([]);
  const [usuarios, setUsuarios] = useState<UserSummary[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [tipoFiltro, setTipoFiltro] = useState<'todos' | TipoArea>('todos');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [areaEditando, setAreaEditando] = useState<Area | null>(null);
  const [formulario, setFormulario] = useState<FormularioArea>(formularioInicial);

  const cargarUsuarios = useCallback(async () => {
    const respuesta = await usersService.getAll(1, 200);
    setUsuarios(respuesta.data);
  }, []);

  const cargarAreas = useCallback(async () => {
    try {
      setEstado('cargando');
      const respuesta = await areasService.getAll(busqueda || undefined, tipoFiltro === 'todos' ? undefined : tipoFiltro);
      setAreas(respuesta);
      setEstado('exito');
    } catch (error) {
      console.error(error);
      setEstado('error');
      toast.error('No se pudieron cargar las áreas');
    }
  }, [busqueda, tipoFiltro]);

  useEffect(() => {
    void cargarUsuarios();
  }, [cargarUsuarios]);

  useEffect(() => {
    void cargarAreas();
  }, [cargarAreas]);

  const responsablesDisponibles = useMemo(() => {
    return usuarios.filter((usuario) => usuario.role?.name === (formulario.type === 'DEPARTMENT' ? 'DEPT_HEAD' : 'LAB_TECH'));
  }, [usuarios, formulario.type]);

  const subareasDisponibles = useMemo(() => {
    return areas.filter((area) => !areaEditando || area.id !== areaEditando.id);
  }, [areas, areaEditando]);

  const abrirAlta = () => {
    setAreaEditando(null);
    setFormulario(formularioInicial);
    setModalAbierto(true);
  };

  const abrirEdicion = (area: Area) => {
    setAreaEditando(area);
    setFormulario({
      name: area.name,
      code: area.code,
      description: area.description || '',
      type: area.type,
      parent_id: area.parent_id || '',
      responsible_user_id: area.responsible_user_id || '',
    });
    setModalAbierto(true);
  };

  const guardarArea = async () => {
    if (!formulario.name || !formulario.code) {
      toast.error('Completá nombre y código del área.');
      return;
    }

    try {
      setGuardando(true);
      const payload = {
        name: formulario.name,
        code: formulario.code,
        description: formulario.description || undefined,
        type: formulario.type,
        parent_id: formulario.parent_id || undefined,
        responsible_user_id: formulario.responsible_user_id || undefined,
      };

      if (areaEditando) {
        await areasService.update(areaEditando.id, payload);
        toast.success('Área actualizada correctamente');
      } else {
        await areasService.create(payload);
        toast.success('Área creada correctamente');
      }

      setModalAbierto(false);
      setFormulario(formularioInicial);
      await cargarAreas();
    } catch (error) {
      console.error(error);
      toast.error('No se pudo guardar el área');
    } finally {
      setGuardando(false);
    }
  };

  const eliminarArea = async (area: Area) => {
    try {
      await areasService.remove(area.id);
      toast.success('Área desactivada correctamente');
      await cargarAreas();
    } catch (error) {
      console.error(error);
      toast.error('No se pudo desactivar el área');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-ds-text">Gestión de áreas</h1>
          <p className="mt-1 text-sm text-ds-text-secondary">
            Administrá departamentos, laboratorios y su jerarquía organizacional.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => void cargarAreas()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Actualizar
          </Button>
          <Button onClick={abrirAlta}>
            <Plus className="mr-2 h-4 w-4" />
            Nueva área
          </Button>
        </div>
      </div>

      <Card className="border-ds-border bg-white">
        <CardContent className="grid gap-3 p-4 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ds-text-muted" />
            <Input
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
              placeholder="Buscar por nombre o código"
              className="pl-9"
            />
          </div>

          <Select value={tipoFiltro} onValueChange={(value: 'todos' | TipoArea) => setTipoFiltro(value)}>
            <SelectTrigger>
              <SelectValue placeholder="Tipo de área" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los tipos</SelectItem>
              <SelectItem value="DEPARTMENT">Departamento</SelectItem>
              <SelectItem value="LAB">Laboratorio</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {estado === 'error' && (
        <Card className="border-ds-border bg-white">
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <AlertCircle className="h-8 w-8 text-ds-danger" />
            <div>
              <h3 className="text-lg font-semibold text-ds-text">No se pudieron cargar las áreas</h3>
              <p className="text-sm text-ds-text-secondary">Revisá la conexión con el backend e intentá nuevamente.</p>
            </div>
            <Button variant="outline" onClick={() => void cargarAreas()}>Reintentar</Button>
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
            <CardTitle className="text-base">Áreas configuradas</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Código</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Área padre</TableHead>
                  <TableHead>Responsable</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {areas.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-10 text-center text-ds-text-secondary">
                      No hay áreas registradas.
                    </TableCell>
                  </TableRow>
                ) : (
                  areas.map((area) => (
                    <TableRow key={area.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium text-ds-text">{area.name}</p>
                          {area.description && <p className="text-xs text-ds-text-muted">{area.description}</p>}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{area.code}</TableCell>
                      <TableCell>{tipoLabel[area.type]}</TableCell>
                      <TableCell>{area.parent?.name || '—'}</TableCell>
                      <TableCell>
                        {area.responsible_user
                          ? `${area.responsible_user.first_name} ${area.responsible_user.last_name}`
                          : 'Sin responsable'}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => abrirEdicion(area)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => void eliminarArea(area)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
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

      <Dialog open={modalAbierto} onOpenChange={setModalAbierto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{areaEditando ? 'Editar área' : 'Nueva área'}</DialogTitle>
            <DialogDescription>
              Definí la estructura organizacional y la responsabilidad contextual.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="area-name">Nombre</Label>
              <Input id="area-name" value={formulario.name} onChange={(event) => setFormulario((prev) => ({ ...prev, name: event.target.value }))} />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="area-code">Código</Label>
              <Input id="area-code" value={formulario.code} onChange={(event) => setFormulario((prev) => ({ ...prev, code: event.target.value }))} />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="area-description">Descripción</Label>
              <Input id="area-description" value={formulario.description} onChange={(event) => setFormulario((prev) => ({ ...prev, description: event.target.value }))} />
            </div>

            <div className="grid gap-2 md:grid-cols-2">
              <div className="grid gap-2">
                <Label>Tipo de área</Label>
                <Select value={formulario.type} onValueChange={(value: TipoArea) => setFormulario((prev) => ({ ...prev, type: value, responsible_user_id: '' }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccioná un tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DEPARTMENT">Departamento</SelectItem>
                    <SelectItem value="LAB">Laboratorio</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label>Área padre</Label>
                <Select value={formulario.parent_id || 'sin-padre'} onValueChange={(value) => setFormulario((prev) => ({ ...prev, parent_id: value === 'sin-padre' ? '' : value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccioná un área padre" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sin-padre">Sin área padre</SelectItem>
                    {subareasDisponibles.map((area) => (
                      <SelectItem key={area.id} value={area.id}>{area.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-2">
              <Label>Responsable</Label>
              <Select value={formulario.responsible_user_id || 'sin-responsable'} onValueChange={(value) => setFormulario((prev) => ({ ...prev, responsible_user_id: value === 'sin-responsable' ? '' : value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccioná un responsable" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sin-responsable">Sin responsable</SelectItem>
                  {responsablesDisponibles.map((usuario) => (
                    <SelectItem key={usuario.id} value={usuario.id}>
                      {usuario.first_name} {usuario.last_name} · {usuario.role?.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setModalAbierto(false)}>Cancelar</Button>
            <Button onClick={() => void guardarArea()} disabled={guardando}>
              {guardando ? 'Guardando...' : areaEditando ? 'Guardar cambios' : 'Crear área'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
