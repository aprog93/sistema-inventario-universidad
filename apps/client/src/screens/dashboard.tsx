'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, AlertCircle, Boxes, ClipboardList, RefreshCw, TriangleAlert, Wrench } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { dashboardService, reportsService, type DashboardSummary, type EquipmentAgingReport, type InventoryByAreaReport } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

type EstadoVista = 'cargando' | 'exito' | 'error';

interface DatosDashboard {
  resumen: DashboardSummary;
  inventarioPorArea: InventoryByAreaReport[];
  antiguedad: EquipmentAgingReport[];
}

function TarjetaSkeleton() {
  return <Skeleton className="h-32 w-full rounded-lg" />;
}

function EstadoError({ onRetry }: { onRetry: () => void }) {
  return (
    <Card className="border-ds-border bg-white">
      <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
        <div className="rounded-full bg-red-50 p-4">
          <AlertCircle className="h-8 w-8 text-ds-danger" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-ds-text">No pudimos cargar el panel</h3>
          <p className="mt-1 text-sm text-ds-text-secondary">
            Verificá que el backend esté levantado y que <code>NEXT_PUBLIC_API_URL</code> apunte al API.
          </p>
        </div>
        <Button variant="outline" onClick={onRetry}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Reintentar
        </Button>
      </CardContent>
    </Card>
  );
}

export function Dashboard() {
  const [estado, setEstado] = useState<EstadoVista>('cargando');
  const [datos, setDatos] = useState<DatosDashboard | null>(null);

  const cargarDashboard = useCallback(async () => {
    try {
      setEstado('cargando');
      const [resumen, inventarioPorArea, antiguedad] = await Promise.all([
        dashboardService.getSummary(),
        reportsService.getInventoryByArea(),
        reportsService.getEquipmentAging(),
      ]);

      setDatos({ resumen, inventarioPorArea, antiguedad });
      setEstado('exito');
    } catch (error) {
      console.error(error);
      setEstado('error');
      toast.error('No se pudo cargar el dashboard');
    }
  }, []);

  useEffect(() => {
    void cargarDashboard();
  }, [cargarDashboard]);

  const metricas = useMemo(() => {
    if (!datos) return [];
    return [
      {
        titulo: 'Equipos registrados',
        valor: datos.resumen.metrics.total_equipment,
        descripcion: 'Inventario operativo total',
        icono: <Boxes className="h-5 w-5 text-ds-primary" />,
      },
      {
        titulo: 'Equipos defectuosos',
        valor: datos.resumen.metrics.defective,
        descripcion: 'Requieren atención',
        icono: <TriangleAlert className="h-5 w-5 text-ds-danger" />,
      },
      {
        titulo: 'En mantenimiento',
        valor: datos.resumen.metrics.under_repair,
        descripcion: 'Actualmente en taller',
        icono: <Wrench className="h-5 w-5 text-ds-warning" />,
      },
      {
        titulo: 'Solicitudes pendientes',
        valor: datos.resumen.metrics.pending_maintenance,
        descripcion: 'Esperan aprobación',
        icono: <ClipboardList className="h-5 w-5 text-ds-accent" />,
      },
    ];
  }, [datos]);

  if (estado === 'error') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-ds-text">Panel general</h1>
          <Badge variant="outline" className="border-ds-danger text-ds-danger">Error</Badge>
        </div>
        <EstadoError onRetry={() => void cargarDashboard()} />
      </div>
    );
  }

  if (estado === 'cargando' || !datos) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-10 w-28" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <TarjetaSkeleton key={index} />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 w-full rounded-lg" />
          <Skeleton className="h-80 w-full rounded-lg" />
        </div>
        <Skeleton className="h-80 w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-ds-text">Panel general</h1>
          <p className="mt-1 text-sm text-ds-text-secondary">
            Resumen operativo del inventario universitario.
          </p>
        </div>
        <Button variant="outline" onClick={() => void cargarDashboard()}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Actualizar
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metricas.map((item) => (
          <Card key={item.titulo} className="border-ds-border bg-white">
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-ds-text-secondary">{item.titulo}</p>
                  <p className="mt-2 text-3xl font-bold text-ds-text">{item.valor}</p>
                  <p className="mt-2 text-xs text-ds-text-muted">{item.descripcion}</p>
                </div>
                <div className="rounded-lg bg-ds-secondary p-3">{item.icono}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border-ds-border bg-white">
          <CardHeader>
            <CardTitle className="text-base">Inventario por área</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={datos.inventarioPorArea}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="area" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="total" name="Equipos" fill="#0B3C5D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-ds-border bg-white">
          <CardHeader>
            <CardTitle className="text-base">Antigüedad del parque tecnológico</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={datos.antiguedad}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Cantidad" fill="#1D9BF0" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-ds-border bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Activity className="h-4 w-4" />
            Actividad reciente
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {datos.resumen.recent_activity.length === 0 ? (
              <p className="text-sm text-ds-text-secondary">Todavía no hay actividad reciente registrada.</p>
            ) : (
              datos.resumen.recent_activity.map((actividad, index) => (
                <div key={`${actividad.timestamp}-${index}`} className="flex items-start justify-between gap-4 rounded-lg border border-ds-border p-3">
                  <div>
                    <p className="text-sm font-medium text-ds-text">{actividad.action}</p>
                    <p className="text-xs text-ds-text-secondary">
                      Usuario: {actividad.user} · Entidad: {actividad.entity_type}
                    </p>
                  </div>
                  <span className="text-xs text-ds-text-muted">{new Date(actividad.timestamp).toLocaleString('es-AR')}</span>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
