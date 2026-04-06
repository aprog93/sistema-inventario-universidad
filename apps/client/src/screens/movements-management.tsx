'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowRightLeft, Plus, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/components/auth/auth-provider';
import { areasService, assignmentsService, equipmentService, type Area, type Equipment, type EquipmentAssignment } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface FormularioMovimiento {
  equipment_id: string;
  to_area_id: string;
  reason: string;
}

const inicial: FormularioMovimiento = {
  equipment_id: '',
  to_area_id: '',
  reason: '',
};

export function MovementsManagement() {
  const { user } = useAuth();
  const [estado, setEstado] = useState<'cargando' | 'exito' | 'error'>('cargando');
  const [movimientos, setMovimientos] = useState<EquipmentAssignment[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [equipos, setEquipos] = useState<Equipment[]>([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [formulario, setFormulario] = useState<FormularioMovimiento>(inicial);

  const cargarBase = useCallback(async () => {
    try {
      setEstado('cargando');
      const [assignments, allAreas, equipmentPage] = await Promise.all([
        assignmentsService.getAll(),
        areasService.getAll(),
        equipmentService.getAll({ page: 1, limit: 200 }),
      ]);
      const filteredAssignments = !user || user.role?.name === 'ADMIN' || user.role?.name === 'AUDITOR'
        ? assignments
        : assignments.filter((movement) => movement.from_area_id === user.area_id || movement.performed_by === user.id);
      setMovimientos(filteredAssignments);
      setAreas(allAreas);
      setEquipos(equipmentPage.data);
      setEstado('exito');
    } catch (error) {
      console.error(error);
      setEstado('error');
      toast.error('No se pudieron cargar los movimientos');
    }
  }, [user]);

  useEffect(() => { void cargarBase(); }, [cargarBase]);

  const equipoSeleccionado = useMemo(() => equipos.find((item) => item.id === formulario.equipment_id), [equipos, formulario.equipment_id]);

  const areasDestino = useMemo(() => areas.filter((area) => area.id !== equipoSeleccionado?.area_id), [areas, equipoSeleccionado?.area_id]);

  const transferir = async () => {
    if (!user) {
      toast.error('Necesitás iniciar sesión para registrar movimientos.');
      return;
    }

    if (!formulario.equipment_id || !formulario.to_area_id || !formulario.reason) {
      toast.error('Completá equipo, área destino y motivo.');
      return;
    }
    try {
      await assignmentsService.transfer(formulario.equipment_id, {
        ...formulario,
        performed_by: user.id,
      });
      toast.success('Movimiento registrado correctamente');
      setModalAbierto(false);
      setFormulario(inicial);
      await cargarBase();
    } catch (error) {
      console.error(error);
      toast.error('No se pudo registrar el movimiento');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-ds-text">Movimientos</h1>
          <p className="mt-1 text-sm text-ds-text-secondary">Transferí equipos entre áreas con trazabilidad completa.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => void cargarBase()}><RefreshCw className="mr-2 h-4 w-4" />Actualizar</Button>
          <Button onClick={() => setModalAbierto(true)}><Plus className="mr-2 h-4 w-4" />Nuevo movimiento</Button>
        </div>
      </div>

      {estado === 'error' && <Card className="border-ds-border bg-white"><CardContent className="flex flex-col items-center gap-4 py-12 text-center"><AlertCircle className="h-8 w-8 text-ds-danger" /><p className="text-sm text-ds-text-secondary">No se pudieron cargar los movimientos.</p></CardContent></Card>}
      {estado === 'cargando' && <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-lg" />)}</div>}

      {estado === 'exito' && (
        <Card className="border-ds-border bg-white">
          <CardHeader><CardTitle className="text-base">Historial de movimientos</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Equipo</TableHead><TableHead>Origen</TableHead><TableHead>Destino</TableHead><TableHead>Motivo</TableHead><TableHead>Ejecutado por</TableHead><TableHead>Fecha</TableHead></TableRow></TableHeader>
              <TableBody>
                {movimientos.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="py-10 text-center text-ds-text-secondary">No hay movimientos registrados.</TableCell></TableRow>
                ) : movimientos.map((mov) => (
                  <TableRow key={mov.id}>
                    <TableCell><div><p className="font-medium text-ds-text">{mov.equipment?.name || '—'}</p><p className="text-xs text-ds-text-muted">{mov.equipment?.inventory_number || '—'}</p></div></TableCell>
                    <TableCell>{mov.from_area?.name || '—'}</TableCell>
                    <TableCell>{mov.to_area?.name || '—'}</TableCell>
                    <TableCell>{mov.reason}</TableCell>
                    <TableCell>{mov.performer ? `${mov.performer.first_name} ${mov.performer.last_name}` : '—'}</TableCell>
                    <TableCell>{new Date(mov.assigned_at).toLocaleString('es-AR')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Dialog open={modalAbierto} onOpenChange={setModalAbierto}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nuevo movimiento</DialogTitle><DialogDescription>Transferí un equipo entre áreas registrando el responsable y el motivo.</DialogDescription></DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-2"><Label>Equipo</Label><Select value={formulario.equipment_id || undefined} onValueChange={(value) => setFormulario((p) => ({ ...p, equipment_id: value, to_area_id: '' }))}><SelectTrigger><SelectValue placeholder="Seleccioná un equipo" /></SelectTrigger><SelectContent>{equipos.map((equipo) => <SelectItem key={equipo.id} value={equipo.id}>{equipo.name} · {equipo.inventory_number}</SelectItem>)}</SelectContent></Select></div>
            <div className="grid gap-2"><Label>Área destino</Label><Select value={formulario.to_area_id || undefined} onValueChange={(value) => setFormulario((p) => ({ ...p, to_area_id: value }))}><SelectTrigger><SelectValue placeholder="Seleccioná un área destino" /></SelectTrigger><SelectContent>{areasDestino.map((area) => <SelectItem key={area.id} value={area.id}>{area.name} · {area.type === 'LAB' ? 'Laboratorio' : 'Departamento'}</SelectItem>)}</SelectContent></Select></div>
            <div className="grid gap-2"><Label>Responsable de la transferencia</Label><Input value={user ? `${user.first_name} ${user.last_name} · ${user.role?.name}` : 'Sin sesión'} disabled /></div>
            <div className="grid gap-2"><Label htmlFor="reason">Motivo</Label><Input id="reason" value={formulario.reason} onChange={(e) => setFormulario((p) => ({ ...p, reason: e.target.value }))} /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setModalAbierto(false)}>Cancelar</Button><Button onClick={() => void transferir()}><ArrowRightLeft className="mr-2 h-4 w-4" />Registrar movimiento</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
