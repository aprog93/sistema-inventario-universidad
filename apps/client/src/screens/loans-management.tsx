'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Plus, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/components/auth/auth-provider';
import { equipmentService, loansService, type Equipment, type EquipmentLoan } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type EstadoVista = 'cargando' | 'exito' | 'error';

interface FormularioPrestamo {
  equipment_id: string;
  borrower_name: string;
  borrower_id: string;
  borrower_email: string;
  start_date: string;
  expected_return_date: string;
  notes: string;
}

const inicial: FormularioPrestamo = {
  equipment_id: '',
  borrower_name: '',
  borrower_id: '',
  borrower_email: '',
  start_date: new Date().toISOString().slice(0, 10),
  expected_return_date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
  notes: '',
};

export function LoansManagement() {
  const { user } = useAuth();
  const [estado, setEstado] = useState<EstadoVista>('cargando');
  const [prestamos, setPrestamos] = useState<EquipmentLoan[]>([]);
  const [equipos, setEquipos] = useState<Equipment[]>([]);
  const [statusFilter, setStatusFilter] = useState<'todos' | 'ACTIVE' | 'RETURNED' | 'OVERDUE'>('todos');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [formulario, setFormulario] = useState<FormularioPrestamo>(inicial);

  const cargarBase = useCallback(async () => {
    try {
      setEstado('cargando');
      const [loans, equipmentPage] = await Promise.all([
        loansService.getAll(statusFilter === 'todos' ? undefined : statusFilter),
        equipmentService.getAll({ page: 1, limit: 200 }),
      ]);
      const filteredLoans = !user || user.role?.name === 'ADMIN' || user.role?.name === 'AUDITOR'
        ? loans
        : loans.filter((loan) => loan.equipment?.area?.id === user.area_id || loan.created_by === user.id);
      setPrestamos(filteredLoans);
      setEquipos(equipmentPage.data);
      setEstado('exito');
    } catch (error) {
      console.error(error);
      setEstado('error');
      toast.error('No se pudieron cargar los préstamos');
    }
  }, [statusFilter, user]);

  useEffect(() => { void cargarBase(); }, [cargarBase]);

  const crearPrestamo = async () => {
    if (!user) {
      toast.error('Necesitás iniciar sesión para registrar préstamos.');
      return;
    }

    if (!formulario.equipment_id || !formulario.borrower_name) {
      toast.error('Completá equipo y destinatario del préstamo.');
      return;
    }

    try {
      await loansService.create({
        equipment_id: formulario.equipment_id,
        created_by: user.id,
        borrower_name: formulario.borrower_name,
        borrower_id: formulario.borrower_id || undefined,
        borrower_email: formulario.borrower_email || undefined,
        start_date: formulario.start_date,
        expected_return_date: formulario.expected_return_date,
        notes: formulario.notes || undefined,
      });
      toast.success('Préstamo registrado');
      setModalAbierto(false);
      setFormulario(inicial);
      await cargarBase();
    } catch (error) {
      console.error(error);
      toast.error('No se pudo registrar el préstamo');
    }
  };

  const devolver = async (prestamo: EquipmentLoan) => {
    try {
      await loansService.returnLoan(prestamo.id);
      toast.success('Préstamo devuelto');
      await cargarBase();
    } catch (error) {
      console.error(error);
      toast.error('No se pudo registrar la devolución');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-ds-text">Préstamos</h1>
          <p className="mt-1 text-sm text-ds-text-secondary">Gestioná préstamos de equipos con control contextual por área.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => void cargarBase()}><RefreshCw className="mr-2 h-4 w-4" />Actualizar</Button>
          <Button onClick={() => setModalAbierto(true)}><Plus className="mr-2 h-4 w-4" />Nuevo préstamo</Button>
        </div>
      </div>

      <Card className="border-ds-border bg-white">
        <CardContent className="p-4">
          <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
            <SelectTrigger className="w-full md:w-64"><SelectValue placeholder="Filtrar por estado" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los estados</SelectItem>
              <SelectItem value="ACTIVE">Activo</SelectItem>
              <SelectItem value="RETURNED">Devuelto</SelectItem>
              <SelectItem value="OVERDUE">Vencido</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {estado === 'error' && <Card className="border-ds-border bg-white"><CardContent className="flex flex-col items-center gap-4 py-12 text-center"><AlertCircle className="h-8 w-8 text-ds-danger" /><p className="text-sm text-ds-text-secondary">No se pudieron cargar los préstamos.</p></CardContent></Card>}
      {estado === 'cargando' && <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-lg" />)}</div>}

      {estado === 'exito' && (
        <Card className="border-ds-border bg-white">
          <CardHeader><CardTitle className="text-base">Listado de préstamos</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Equipo</TableHead><TableHead>Área</TableHead><TableHead>Destinatario</TableHead><TableHead>Estado</TableHead><TableHead>Dev. esperada</TableHead><TableHead className="text-right">Acciones</TableHead></TableRow></TableHeader>
              <TableBody>
                {prestamos.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="py-10 text-center text-ds-text-secondary">No hay préstamos registrados.</TableCell></TableRow>
                ) : prestamos.map((prestamo) => (
                  <TableRow key={prestamo.id}>
                    <TableCell><div><p className="font-medium text-ds-text">{prestamo.equipment?.name || '—'}</p><p className="text-xs text-ds-text-muted">{prestamo.equipment?.inventory_number || '—'}</p></div></TableCell>
                    <TableCell>{prestamo.equipment?.area?.name || '—'}</TableCell>
                    <TableCell>{prestamo.borrower_name}</TableCell>
                    <TableCell>{prestamo.status === 'ACTIVE' ? 'Activo' : prestamo.status === 'RETURNED' ? 'Devuelto' : 'Vencido'}</TableCell>
                    <TableCell>{new Date(prestamo.expected_return_date).toLocaleDateString('es-AR')}</TableCell>
                    <TableCell className="text-right">{prestamo.status === 'ACTIVE' || prestamo.status === 'OVERDUE' ? <Button variant="outline" size="sm" onClick={() => void devolver(prestamo)}><CheckCircle2 className="mr-1 h-4 w-4" />Devolver</Button> : '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Dialog open={modalAbierto} onOpenChange={setModalAbierto}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nuevo préstamo</DialogTitle><DialogDescription>Registrá un préstamo indicando el responsable contextual que lo autoriza.</DialogDescription></DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-2"><Label>Equipo</Label><Select value={formulario.equipment_id || undefined} onValueChange={(value) => setFormulario((p) => ({ ...p, equipment_id: value }))}><SelectTrigger><SelectValue placeholder="Seleccioná un equipo" /></SelectTrigger><SelectContent>{equipos.filter((e) => e.status === 'OPERATIONAL').map((equipo) => <SelectItem key={equipo.id} value={equipo.id}>{equipo.name} · {equipo.inventory_number}</SelectItem>)}</SelectContent></Select></div>
            <div className="grid gap-2"><Label>Responsable</Label><Input value={user ? `${user.first_name} ${user.last_name} · ${user.role?.name}` : 'Sin sesión'} disabled /></div>
            <div className="grid gap-2"><Label htmlFor="borrower_name">Destinatario</Label><Input id="borrower_name" value={formulario.borrower_name} onChange={(e) => setFormulario((p) => ({ ...p, borrower_name: e.target.value }))} /></div>
            <div className="grid gap-2 md:grid-cols-2"><div className="grid gap-2"><Label htmlFor="borrower_id">Identificación</Label><Input id="borrower_id" value={formulario.borrower_id} onChange={(e) => setFormulario((p) => ({ ...p, borrower_id: e.target.value }))} /></div><div className="grid gap-2"><Label htmlFor="borrower_email">Email</Label><Input id="borrower_email" value={formulario.borrower_email} onChange={(e) => setFormulario((p) => ({ ...p, borrower_email: e.target.value }))} /></div></div>
            <div className="grid gap-2 md:grid-cols-2"><div className="grid gap-2"><Label htmlFor="start_date">Inicio</Label><Input id="start_date" type="date" value={formulario.start_date} onChange={(e) => setFormulario((p) => ({ ...p, start_date: e.target.value }))} /></div><div className="grid gap-2"><Label htmlFor="expected_return_date">Devolución esperada</Label><Input id="expected_return_date" type="date" value={formulario.expected_return_date} onChange={(e) => setFormulario((p) => ({ ...p, expected_return_date: e.target.value }))} /></div></div>
            <div className="grid gap-2"><Label htmlFor="notes">Notas</Label><Input id="notes" value={formulario.notes} onChange={(e) => setFormulario((p) => ({ ...p, notes: e.target.value }))} /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setModalAbierto(false)}>Cancelar</Button><Button onClick={() => void crearPrestamo()}>Registrar préstamo</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
