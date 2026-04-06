'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, RefreshCw, Shield } from 'lucide-react';
import { auditService, type AuditLog } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';

type EstadoVista = 'cargando' | 'exito' | 'error';

export function AuditScreen() {
  const [estado, setEstado] = useState<EstadoVista>('cargando');
  const [registros, setRegistros] = useState<AuditLog[]>([]);
  const [action, setAction] = useState('todas');
  const [entityType, setEntityType] = useState('todas');

  const cargar = useCallback(async () => {
    try {
      setEstado('cargando');
      const respuesta = await auditService.getAll({
        action: action !== 'todas' ? action : undefined,
        entityType: entityType !== 'todas' ? entityType : undefined,
        page: 1,
        limit: 100,
      });
      setRegistros(respuesta.data);
      setEstado('exito');
    } catch (error) {
      console.error(error);
      setEstado('error');
      toast.error('No se pudo cargar la auditoría');
    }
  }, [action, entityType]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-ds-text">Auditoría</h1>
          <p className="mt-1 text-sm text-ds-text-secondary">Registro consolidado de acciones y trazabilidad del sistema.</p>
        </div>
        <Button variant="outline" onClick={() => void cargar()}><RefreshCw className="mr-2 h-4 w-4" />Actualizar</Button>
      </div>

      <Card className="border-ds-border bg-white">
        <CardContent className="grid gap-3 p-4 md:grid-cols-2">
          <Select value={action} onValueChange={setAction}>
            <SelectTrigger><SelectValue placeholder="Filtrar por acción" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas las acciones</SelectItem>
              <SelectItem value="USER_LOGIN">USER_LOGIN</SelectItem>
              <SelectItem value="EQUIPMENT_CREATED">EQUIPMENT_CREATED</SelectItem>
              <SelectItem value="MAINTENANCE_REQUESTED">MAINTENANCE_REQUESTED</SelectItem>
              <SelectItem value="REPORT_EXPORTED">REPORT_EXPORTED</SelectItem>
            </SelectContent>
          </Select>
          <Select value={entityType} onValueChange={setEntityType}>
            <SelectTrigger><SelectValue placeholder="Filtrar por entidad" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas las entidades</SelectItem>
              <SelectItem value="Equipment">Equipment</SelectItem>
              <SelectItem value="Area">Area</SelectItem>
              <SelectItem value="User">User</SelectItem>
              <SelectItem value="MaintenanceRequest">MaintenanceRequest</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {estado === 'error' && (
        <Card className="border-ds-border bg-white"><CardContent className="flex flex-col items-center gap-4 py-12 text-center"><AlertCircle className="h-8 w-8 text-ds-danger" /><p className="text-sm text-ds-text-secondary">No se pudo cargar la auditoría.</p></CardContent></Card>
      )}
      {estado === 'cargando' && <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-lg" />)}</div>}

      {estado === 'exito' && (
        <Card className="border-ds-border bg-white">
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Shield className="h-4 w-4" />Eventos auditados</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Acción</TableHead><TableHead>Entidad</TableHead><TableHead>Usuario</TableHead><TableHead>Fecha</TableHead></TableRow></TableHeader>
              <TableBody>
                {registros.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="py-10 text-center text-ds-text-secondary">No hay eventos para mostrar.</TableCell></TableRow>
                ) : registros.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>{log.action}</TableCell>
                    <TableCell>{log.entity_type}</TableCell>
                    <TableCell>{log.user_email || 'system'}</TableCell>
                    <TableCell>{new Date(log.created_at).toLocaleString('es-AR')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
