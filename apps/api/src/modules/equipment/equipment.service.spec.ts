import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { AreaType, RoleName } from '@prisma/client';
import { EquipmentService } from './equipment.service';

describe('EquipmentService', () => {
  const prisma = {
    area: {
      findUnique: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
    equipment: {
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    equipmentAssignment: {
      findMany: jest.fn(),
    },
  };

  let service: EquipmentService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new EquipmentService(prisma as never);
  });

  it('filtra listado por área del DEPT_HEAD', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'head-1',
      area_id: 'area-dept',
      role: { name: RoleName.DEPT_HEAD },
      area: { id: 'area-dept' },
    });
    prisma.equipment.findMany.mockResolvedValue([]);
    prisma.equipment.count.mockResolvedValue(0);

    await service.findAll({}, 'head-1', RoleName.DEPT_HEAD);

    expect(prisma.equipment.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ area_id: 'area-dept' }),
      }),
    );
  });

  it('rechaza lectura de equipo fuera del ownership contextual', async () => {
    prisma.equipment.findUnique.mockResolvedValue({ id: 'eq-1', area_id: 'area-otro' });
    prisma.user.findUnique.mockResolvedValue({
      id: 'head-1',
      area_id: 'area-dept',
      role: { name: RoleName.DEPT_HEAD },
      area: { id: 'area-dept' },
    });
    prisma.equipment.findFirst.mockResolvedValue(null);

    await expect(service.findById('eq-1', 'head-1', RoleName.DEPT_HEAD)).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rechaza creación si el usuario no tiene ownership contextual del área', async () => {
    prisma.equipment.findUnique.mockResolvedValue(null);
    prisma.area.findUnique.mockResolvedValue({
      id: 'area-lab',
      type: AreaType.LAB,
      responsible_user: { role: { name: RoleName.LAB_TECH } },
    });
    prisma.user.findUnique.mockResolvedValue({
      id: 'head-1',
      area_id: 'area-dept',
      role: { name: RoleName.DEPT_HEAD },
      area: { id: 'area-dept' },
    });

    await expect(
      service.create(
        {
          inventory_number: 'INV-TEST-001',
          name: 'Equipo de prueba',
          category_id: 'cat-1',
          area_id: 'area-lab',
        },
        'head-1',
        RoleName.DEPT_HEAD,
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rechaza cambio de estado terminal desde DECOMMISSIONED', async () => {
    prisma.equipment.findUnique.mockResolvedValue({
      id: 'eq-1',
      area_id: 'area-dept',
      status: 'DECOMMISSIONED',
    });
    prisma.user.findUnique.mockResolvedValue({
      id: 'admin-1',
      role: { name: RoleName.ADMIN },
      area: null,
    });

    await expect(
      service.changeStatus('eq-1', { status: 'OPERATIONAL', reason: 'No debería' }, 'admin-1', RoleName.ADMIN),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
