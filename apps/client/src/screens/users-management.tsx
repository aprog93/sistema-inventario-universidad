'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Pencil, Plus, RefreshCw, Search, Trash2, UserCog } from 'lucide-react';
import { toast } from 'sonner';
import { usersService, catalogService, type UserSummary, type Area, type Role } from '@/lib/api';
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

interface FormularioUsuario {
  email: string;
  first_name: string;
  last_name: string;
  role_id: string;
  area_id: string;
}

const formularioInicial: FormularioUsuario = {
  email: '',
  first_name: '',
  last_name: '',
  role_id: '',
  area_id: '',
};

const rolLabel: Record<string, string> = {
  ADMIN: 'Administrador',
  DEPT_HEAD: 'Jefe de Departamento',
  LAB_TECH: 'Técnico de Laboratorio',
  TECH: 'Técnico',
  AUDITOR: 'Auditor',
};

const rolColor: Record<string, string> = {
  ADMIN: 'bg-red-100 text-red-700 border-red-200',
  DEPT_HEAD: 'bg-purple-100 text-purple-700 border-purple-200',
  LAB_TECH: 'bg-blue-100 text-blue-700 border-blue-200',
  TECH: 'bg-amber-100 text-amber-700 border-amber-200',
  AUDITOR: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function UsersManagement() {
  const [estado, setEstado] = useState<EstadoVista>('cargando');
  const [usuarios, setUsuarios] = useState<UserSummary[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [paginaActual, setPaginaActual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [busqueda, setBusqueda] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modalEliminarAbierto, setModalEliminarAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState<UserSummary | null>(null);
  const [usuarioAEliminar, setUsuarioAEliminar] = useState<UserSummary | null>(null);
  const [formulario, setFormulario] = useState<FormularioUsuario>(formularioInicial);

  const cargarCatalogos = useCallback(async () => {
    try {
      const [areasData, rolesData] = await Promise.all([
        catalogService.getAreas(),
        catalogService.getRoles(),
      ]);
      setAreas(areasData);
      setRoles(rolesData);
    } catch (error) {
      console.error('Error cargando catálogos:', error);
    }
  }, []);

  const cargarUsuarios = useCallback(async () => {
    try {
      setEstado('cargando');
      const respuesta = await usersService.getAll(paginaActual, 20);
      setUsuarios(respuesta.data);
      setTotalPaginas(Math.max(1, respuesta.meta.total_pages || 1));
      setEstado('exito');
    } catch (error) {
      console.error(error);
      setEstado('error');
      toast.error('No se pudo cargar los usuarios');
    }
  }, [paginaActual]);

  useEffect(() => {
    void cargarCatalogos();
  }, [cargarCatalogos]);

  useEffect(() => {
    void cargarUsuarios();
  }, [cargarUsuarios]);

  const abrirAlta = () => {
    setUsuarioEditando(null);
    setFormulario(formularioInicial);
    setModalAbierto(true);
  };

  const abrirEdicion = (usuario: UserSummary) => {
    setUsuarioEditando(usuario);
    setFormulario({
      email: usuario.email,
      first_name: usuario.first_name,
      last_name: usuario.last_name,
      role_id: usuario.role?.id || '',
      area_id: usuario.area_id || '',
    });
    setModalAbierto(true);
  };

  const abrirEliminar = (usuario: UserSummary) => {
    setUsuarioAEliminar(usuario);
    setModalEliminarAbierto(true);
  };

  const guardarUsuario = async () => {
    if (!formulario.email || !formulario.first_name || !formulario.last_name || !formulario.role_id) {
      toast.error('Completá todos los campos obligatorios');
      return;
    }

    try {
      setGuardando(true);
      if (usuarioEditando) {
        await usersService.update(usuarioEditando.id, {
          email: formulario.email,
          first_name: formulario.first_name,
          last_name: formulario.last_name,
          role_id: formulario.role_id,
          area_id: formulario.area_id || undefined,
        });
        toast.success('Usuario actualizado correctamente');
      } else {
        await usersService.create({
          email: formulario.email,
          first_name: formulario.first_name,
          last_name: formulario.last_name,
          role_id: formulario.role_id,
          password: 'Cambiar123!',
          area_id: formulario.area_id || undefined,
        });
        toast.success('Usuario creado correctamente');
      }

      setModalAbierto(false);
      setFormulario(formularioInicial);
      await cargarUsuarios();
    } catch (error: any) {
      console.error(error);
      const mensaje = error?.payload?.message || 'No se pudo guardar el usuario';
      toast.error(Array.isArray(mensaje) ? mensaje.join(', ') : mensaje);
    } finally {
      setGuardando(false);
    }
  };

  const eliminarUsuario = async () => {
    if (!usuarioAEliminar) return;

    try {
      await usersService.remove(usuarioAEliminar.id);
      toast.success('Usuario eliminado correctamente');
      setModalEliminarAbierto(false);
      setUsuarioAEliminar(null);
      await cargarUsuarios();
    } catch (error: any) {
      console.error(error);
      const mensaje = error?.payload?.message || 'No se pudo eliminar el usuario';
      toast.error(Array.isArray(mensaje) ? mensaje.join(', ') : mensaje);
    }
  };

  const usuariosFiltrados = busqueda
    ? usuarios.filter(
        (u) =>
          u.email.toLowerCase().includes(busqueda.toLowerCase()) ||
          u.first_name.toLowerCase().includes(busqueda.toLowerCase()) ||
          u.last_name.toLowerCase().includes(busqueda.toLowerCase())
      )
    : usuarios;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-ds-text">Gestión de usuarios</h1>
          <p className="mt-1 text-sm text-ds-text-secondary">
            Administrá los usuarios y sus roles en el sistema.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => void cargarUsuarios()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Actualizar
          </Button>
          <Button onClick={abrirAlta}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo usuario
          </Button>
        </div>
      </div>

      <Card className="border-ds-border bg-white">
        <CardContent className="p-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ds-text-muted" />
            <Input
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
              placeholder="Buscar por email o nombre"
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {estado === 'error' && (
        <Card className="border-ds-border bg-white">
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <AlertCircle className="h-8 w-8 text-ds-danger" />
            <div>
              <h3 className="text-lg font-semibold text-ds-text">No se pudo cargar los usuarios</h3>
              <p className="text-sm text-ds-text-secondary">Probá nuevamente cuando el backend esté disponible.</p>
            </div>
            <Button variant="outline" onClick={() => void cargarUsuarios()}>Reintentar</Button>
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
            <CardTitle className="text-base">Usuarios ({usuariosFiltrados.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Área</TableHead>
                  <TableHead>Rol</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usuariosFiltrados.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-10 text-center text-ds-text-secondary">
                      No hay usuarios para mostrar.
                    </TableCell>
                  </TableRow>
                ) : (
                  usuariosFiltrados.map((usuario) => (
                    <TableRow key={usuario.id}>
                      <TableCell className="font-medium">{usuario.email}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium text-ds-text">{usuario.first_name} {usuario.last_name}</p>
                        </div>
                      </TableCell>
                      <TableCell>{usuario.area?.name || '—'}</TableCell>
                      <TableCell>
                        {usuario.role && (
                          <span className={`inline-flex rounded-full border px-2 py-1 text-xs font-medium ${rolColor[usuario.role.name]}`}>
                            {rolLabel[usuario.role.name]}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => abrirEdicion(usuario)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => abrirEliminar(usuario)}>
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

      {/* Modal de crear/editar usuario */}
      <Dialog open={modalAbierto} onOpenChange={setModalAbierto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{usuarioEditando ? 'Editar usuario' : 'Nuevo usuario'}</DialogTitle>
            <DialogDescription>
              {usuarioEditando ? 'Actualizá los datos del usuario.' : 'Completá la información para crear un nuevo usuario.'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formulario.email}
                disabled={Boolean(usuarioEditando)}
                onChange={(event) => setFormulario((prev) => ({ ...prev, email: event.target.value }))}
              />
            </div>

            <div className="grid gap-2 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="first_name">Nombre *</Label>
                <Input
                  id="first_name"
                  value={formulario.first_name}
                  onChange={(event) => setFormulario((prev) => ({ ...prev, first_name: event.target.value }))}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="last_name">Apellido *</Label>
                <Input
                  id="last_name"
                  value={formulario.last_name}
                  onChange={(event) => setFormulario((prev) => ({ ...prev, last_name: event.target.value }))}
                />
              </div>
            </div>

            <div className="grid gap-2 md:grid-cols-2">
              <div className="grid gap-2">
                <Label>Rol *</Label>
                <Select value={formulario.role_id || undefined} onValueChange={(value) => setFormulario((prev) => ({ ...prev, role_id: value }))}>
                  <SelectTrigger><SelectValue placeholder="Seleccioná un rol" /></SelectTrigger>
                  <SelectContent>
                    {roles.map((rol) => (
                      <SelectItem key={rol.id} value={rol.id}>{rolLabel[rol.name] || rol.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label>Área</Label>
                <Select value={formulario.area_id || 'sin-area'} onValueChange={(value) => setFormulario((prev) => ({ ...prev, area_id: value === 'sin-area' ? '' : value }))}>
                  <SelectTrigger><SelectValue placeholder="Seleccioná un área" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sin-area">Sin área asignada</SelectItem>
                    {areas.map((area) => (
                      <SelectItem key={area.id} value={area.id}>{area.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setModalAbierto(false)}>Cancelar</Button>
            <Button onClick={() => void guardarUsuario()} disabled={guardando}>
              {guardando ? 'Guardando...' : usuarioEditando ? 'Guardar cambios' : 'Crear usuario'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de confirmación de eliminación */}
      <Dialog open={modalEliminarAbierto} onOpenChange={setModalEliminarAbierto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar usuario</DialogTitle>
            <DialogDescription>
              ¿Estás seguro de que deseas eliminar al usuario <strong>{usuarioAEliminar?.first_name} {usuarioAEliminar?.last_name}</strong>? Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button variant="outline" onClick={() => setModalEliminarAbierto(false)}>Cancelar</Button>
            <Button variant="destructive" onClick={() => void eliminarUsuario()}>Eliminar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
