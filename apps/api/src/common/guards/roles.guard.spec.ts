import { ForbiddenException } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { RolesGuard } from './roles.guard';

describe('RolesGuard', () => {
  const reflector = {
    getAllAndOverride: jest.fn(),
  };

  let guard: RolesGuard;

  beforeEach(() => {
    jest.clearAllMocks();
    guard = new RolesGuard(reflector as never);
  });

  function createContext(user?: { role?: string }) {
    return {
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
    } as never;
  }

  it('permite cuando no hay roles requeridos', () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);
    expect(guard.canActivate(createContext())).toBe(true);
  });

  it('permite cuando el rol coincide', () => {
    reflector.getAllAndOverride.mockReturnValue([RoleName.ADMIN]);
    expect(guard.canActivate(createContext({ role: 'ADMIN' }))).toBe(true);
  });

  it('rechaza cuando el rol no coincide', () => {
    reflector.getAllAndOverride.mockReturnValue([RoleName.ADMIN]);
    expect(() => guard.canActivate(createContext({ role: 'AUDITOR' }))).toThrow(ForbiddenException);
  });
});
