import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const usersService = {
    findByEmail: jest.fn(),
    findById: jest.fn(),
  };

  const jwtService = {
    sign: jest.fn(),
    verify: jest.fn(),
  };

  const prisma = {
    userSession: {
      create: jest.fn(),
      findMany: jest.fn(),
      delete: jest.fn(),
      deleteMany: jest.fn(),
    },
  };

  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(usersService as never, jwtService as never, prisma as never);
  });

  it('inicia sesión y crea sesión persistida', async () => {
    usersService.findByEmail.mockResolvedValue({
      id: 'user-1',
      email: 'admin@universidad.edu',
      password_hash: 'hashed-pass',
      is_active: true,
      role: { name: 'ADMIN' },
    });
    jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);
    jest.spyOn(bcrypt, 'hash').mockResolvedValue('hashed-refresh' as never);
    jwtService.sign.mockReturnValueOnce('access-token').mockReturnValueOnce('refresh-token');

    const result = await service.login({ email: 'admin@universidad.edu', password: 'Inventario2026!' });

    expect(result).toEqual({
      access_token: 'access-token',
      refresh_token: 'refresh-token',
      expires_in: 900,
    });
    expect(prisma.userSession.create).toHaveBeenCalled();
  });

  it('rechaza login con credenciales inválidas', async () => {
    usersService.findByEmail.mockResolvedValue(null);

    await expect(service.login({ email: 'x@y.com', password: 'bad' })).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rota refresh token cuando la sesión coincide', async () => {
    jwtService.verify.mockReturnValue({ sub: 'user-1' });
    prisma.userSession.findMany.mockResolvedValue([{ id: 'session-1', refresh_token_hash: 'stored-hash' }]);
    jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);
    jest.spyOn(bcrypt, 'hash').mockResolvedValue('new-hash' as never);
    usersService.findById.mockResolvedValue({
      id: 'user-1',
      email: 'admin@universidad.edu',
      is_active: true,
      role: { name: 'ADMIN' },
      first_name: 'Admin',
      last_name: 'Sistema',
      area: null,
    });
    jwtService.sign.mockReturnValueOnce('new-access').mockReturnValueOnce('new-refresh');

    const result = await service.refreshToken('valid-refresh');

    expect(prisma.userSession.delete).toHaveBeenCalledWith({ where: { id: 'session-1' } });
    expect(result.refresh_token).toBe('new-refresh');
  });

  it('retorna usuario actual desde access token', async () => {
    jwtService.verify.mockReturnValue({ sub: 'user-1' });
    usersService.findById.mockResolvedValue({
      id: 'user-1',
      email: 'admin@universidad.edu',
      first_name: 'Admin',
      last_name: 'Sistema',
      is_active: true,
      role: { id: 'role-1', name: 'ADMIN' },
      area: null,
    });

    const result = await service.getCurrentUser('access-token');

    expect(result.email).toBe('admin@universidad.edu');
    expect(result.role?.name).toBe('ADMIN');
  });
});
