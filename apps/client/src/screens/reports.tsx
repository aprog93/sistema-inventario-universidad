'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, FileText, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { reportsService, type ActiveLoanReport, type DefectiveEquipmentReport, type EquipmentAgingReport, type InventoryByAreaReport, type MaintenanceStatusReport, type SummaryReport } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type EstadoVista = 'cargando' | 'exito' | 'error';

interface DatosReportes {
  resumen: SummaryReport;
  inventario: InventoryByAreaReport[];
  defectuosos: DefectiveEquipmentReport[];
  antiguedad: EquipmentAgingReport[];
  mantenimiento: MaintenanceStatusReport[];
  prestamos: ActiveLoanReport[];
}

export function Reports() {
  const [estado, setEstado] = useState<EstadoVista>('cargando');
  const [datos, setDatos] = useState<DatosReportes | null>(null);

  const cargarReportes = useCallback(async () => {
    try {
      setEstado('cargando');
      const [resumen, inventario, defectuosos, antiguedad, mantenimiento, prestamos] = await Promise.all([
        reportsService.getSummary(),
        reportsService.getInventoryByArea(),
        reportsService.getDefectiveEquipment(),
        reportsService.getEquipmentAging(),
        reportsService.getMaintenanceStatus(),
        reportsService.getActiveLoans(),
      ]);

      setDatos({ resumen, inventario, defectuosos, antiguedad, mantenimiento, prestamos });
      setEstado('exito');
    } catch (error) {
      console.error(error);
      setEstado('error');
      toast.error('No se pudieron cargar los reportes');
    }
  }, []);

  useEffect(() => {
    void cargarReportes();
  }, [cargarReportes]);

  if (estado === 'error') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-ds-text">Reportes</h1>
          <Badge variant="outline" className="border-ds-danger text-ds-danger">Error</Badge>
        </div>
        <Card className="border-ds-border bg-white">
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <AlertCircle className="h-8 w-8 text-ds-danger" />
            <div>
              <h3 className="text-lg font-semibold text-ds-text">No se pudieron cargar los reportes</h3>
              <p className="text-sm text-ds-text-secondary">Verificá la conexión con el backend y reintentá.</p>
            </div>
            <Button variant="outline" onClick={() => void cargarReportes()}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Reintentar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (estado === 'cargando' || !datos) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-28 rounded-lg" />)}
        </div>
        <Skeleton className="h-72 rounded-lg" />
        <Skeleton className="h-72 rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-ds-text">Reportes</h1>
          <p className="mt-1 text-sm text-ds-text-secondary">
            Resumen operativo y gerencial del inventario universitario.
          </p>
        </div>
        <Button variant="outline" onClick={() => void cargarReportes()}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Actualizar
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card className="border-ds-border bg-white"><CardContent className="p-5"><p className="text-sm text-ds-text-secondary">Equipos operativos</p><p className="mt-2 text-3xl font-bold text-ds-text">{datos.resumen.operational}</p></CardContent></Card>
        <Card className="border-ds-border bg-white"><CardContent className="p-5"><p className="text-sm text-ds-text-secondary">Equipos defectuosos</p><p className="mt-2 text-3xl font-bold text-ds-text">{datos.resumen.defective}</p></CardContent></Card>
        <Card className="border-ds-border bg-white"><CardContent className="p-5"><p className="text-sm text-ds-text-secondary">Préstamos activos</p><p className="mt-2 text-3xl font-bold text-ds-text">{datos.resumen.active_loans}</p></CardContent></Card>
        <Card className="border-ds-border bg-white"><CardContent className="p-5"><p className="text-sm text-ds-text-secondary">Mantenimientos pendientes</p><p className="mt-2 text-3xl font-bold text-ds-text">{datos.resumen.pending_maintenance}</p></CardContent></Card>
      </div>

      <Card className="border-ds-border bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><FileText className="h-4 w-4" /> Inventario por área</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                  <TableHead>Área</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Total</TableHead>
                <TableHead>Operativos</TableHead>
                <TableHead>Defectuosos</TableHead>
                <TableHead>En reparación</TableHead>
                <TableHead>Prestados</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {datos.inventario.map((item) => (
                <TableRow key={item.code}>
                  <TableCell>{item.area}</TableCell>
                  <TableCell>{item.type === 'LAB' ? 'Laboratorio' : 'Departamento'}</TableCell>
                  <TableCell>{item.total}</TableCell>
                  <TableCell>{item.OPERATIONAL || 0}</TableCell>
                  <TableCell>{item.DEFECTIVE || 0}</TableCell>
                  <TableCell>{item.UNDER_REPAIR || 0}</TableCell>
                  <TableCell>{item.ON_LOAN || 0}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card className="border-ds-border bg-white">
          <CardHeader><CardTitle className="text-base">Equipos defectuosos</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>N° inventario</TableHead>
                  <TableHead>Equipo</TableHead>
                  <TableHead>Área</TableHead>
                  <TableHead>Días en estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {datos.defectuosos.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="py-8 text-center text-ds-text-secondary">No hay equipos defectuosos.</TableCell></TableRow>
                ) : datos.defectuosos.slice(0, 8).map((equipo) => (
                  <TableRow key={equipo.id}>
                    <TableCell className="font-mono text-xs">{equipo.inventory_number}</TableCell>
                    <TableCell>{equipo.name}</TableCell>
                    <TableCell>{equipo.area?.name || '—'}</TableCell>
                    <TableCell>{equipo.days_in_status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="border-ds-border bg-white">
          <CardHeader><CardTitle className="text-base">Estado del mantenimiento</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Estado</TableHead>
                  <TableHead>Cantidad</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {datos.mantenimiento.map((item) => (
                  <TableRow key={item.status}>
                    <TableCell>{item.status}</TableCell>
                    <TableCell>{item.count}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card className="border-ds-border bg-white">
          <CardHeader><CardTitle className="text-base">Antigüedad del inventario</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rango</TableHead>
                  <TableHead>Cantidad</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {datos.antiguedad.map((item) => (
                  <TableRow key={item.range}>
                    <TableCell>{item.range}</TableCell>
                    <TableCell>{item.count}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="border-ds-border bg-white">
          <CardHeader><CardTitle className="text-base">Préstamos activos</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Solicitante</TableHead>
                  <TableHead>Equipo</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Devolución esperada</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {datos.prestamos.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="py-8 text-center text-ds-text-secondary">No hay préstamos activos.</TableCell></TableRow>
                ) : datos.prestamos.map((prestamo) => (
                  <TableRow key={prestamo.id}>
                    <TableCell>{prestamo.borrower_name}</TableCell>
                    <TableCell>{prestamo.equipment?.name || '—'}</TableCell>
                    <TableCell>{prestamo.status}</TableCell>
                    <TableCell>{new Date(prestamo.expected_return_date).toLocaleDateString('es-AR')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
