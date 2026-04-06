'use client';

import React from 'react';
import { Info, LogOut, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

export function SettingsScreen() {
  const { user, logout } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-ds-text">Mi cuenta</h1>
        <p className="mt-1 text-sm text-ds-text-secondary">Información de sesión, rol y contexto operativo actual.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card className="border-ds-border bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><UserRound className="h-4 w-4" />Perfil</CardTitle>
            <CardDescription>Datos del usuario autenticado.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label>Nombre</Label>
              <Input value={user ? `${user.first_name} ${user.last_name}` : ''} disabled />
            </div>
            <div className="grid gap-2">
              <Label>Email</Label>
              <Input value={user?.email || ''} disabled />
            </div>
            <div className="grid gap-2">
              <Label>Rol</Label>
              <Input value={user?.role?.name || ''} disabled />
            </div>
            <div className="grid gap-2">
              <Label>Área contextual</Label>
              <Input value={user?.area ? `${user.area.name} · ${user.area.type}` : 'Sin área asignada'} disabled />
            </div>
          </CardContent>
        </Card>

        <Card className="border-ds-border bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><ShieldCheck className="h-4 w-4" />Seguridad y sesión</CardTitle>
            <CardDescription>Estado de la sesión activa y acciones disponibles.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border border-ds-border bg-ds-secondary p-4">
              <p className="text-sm font-medium text-ds-text">Sesión protegida con JWT + refresh token</p>
              <p className="mt-1 text-xs text-ds-text-secondary">
                Las operaciones críticas usan el usuario autenticado del token y no confían en datos enviados desde la UI.
              </p>
            </div>
            <Separator />
            <Button variant="destructive" onClick={() => void logout()}>
              <LogOut className="mr-2 h-4 w-4" />Cerrar sesión
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="border-ds-border bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><Info className="h-4 w-4" />Notas del sistema</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-ds-text-secondary">
          <p>- El sistema usa áreas dinámicas con responsabilidad contextual.</p>
          <p>- DEPT_HEAD y LAB_TECH operan según el tipo de área asignada.</p>
          <p>- ADMIN conserva acceso global y AUDITOR acceso de lectura.</p>
        </CardContent>
      </Card>
    </div>
  );
}
