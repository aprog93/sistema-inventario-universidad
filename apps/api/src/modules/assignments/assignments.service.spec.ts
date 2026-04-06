import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { AssignmentsService } from './assignments.service';

describe('AssignmentsService', () => {
  const prisma = {
    user: {
      findUnique: jest.fn(),
    },
    area: {
      findUnique: jest.fn(),
    },
    equipment: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    equipmentAssignment: {
      findMany: jest.fn(),
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  let service: AssignmentsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AssignmentsService(prisma as never);
  });

  it('filtra movimientos por área para DEPT_HEAD', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'head-1',
      area_id: 'area-dept',
      role: { name: RoleName.DEPT_HEAD },
      area: { id: 'area-dept' },
    });
    prisma.equipmentAssignment.findMany.mockResolvedValue([]);

    await service.findAll('head-1', RoleName.DEPT_HEAD);

    expect(prisma.equipmentAssignment.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          OR: [{ from_area_id: 'area-dept' }, { to_area_id: 'area-dept' }],
        },
      }),
    );
  });

  it('rechaza acceso a movimientos por equipo para TECH', async () => {
    prisma.equipment.findUnique.mockResolvedValue({ id: 'eq-1', area_id: 'area-1' });
    prisma.user.findUnique.mockResolvedValue({
      id: 'tech-1',
      role: { name: RoleName.TECH },
      area: null,
    });

    await expect(service.findByEquipment('eq-1', 'tech-1', RoleName.TECH)).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rechaza transferencia sin ownership contextual sobre área origen', async () => {
    prisma.equipment.findUnique.mockResolvedValue({
      id: 'eq-1',
      area_id: 'area-lab',
      area: { id: 'area-lab', type: 'LAB', responsible_user_id: 'lab-tech-1' },
    });
    prisma.area.findUnique.mockResolvedValue({ id: 'area-target' });
    prisma.user.findUnique.mockResolvedValue({
      id: 'head-1',
      area_id: 'area-dept',
      role: { name: RoleName.DEPT_HEAD },
      area: { id: 'area-dept' },
    });

    await expect(
      service.transfer(
        'eq-1',
        { to_area_id: 'area-target', reason: 'Mover equipo', performed_by: 'ignored' },
        'head-1',
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
