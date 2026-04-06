import { BadRequestException, NotFoundException } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { MaintenanceService } from './maintenance.service';

describe('MaintenanceService', () => {
  const prisma = {
    maintenanceRequest: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    equipment: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  let service: MaintenanceService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new MaintenanceService(prisma as never);
  });

  it('crea solicitud cuando el responsable contextual coincide', async () => {
    prisma.equipment.findUnique.mockResolvedValue({
      id: 'eq-1',
      area_id: 'area-lab',
      area: { id: 'area-lab', type: 'LAB', responsible_user_id: 'lab-tech-1' },
    });
    prisma.user.findUnique.mockResolvedValue({
      id: 'lab-tech-1',
      area_id: 'area-lab',
      role: { name: RoleName.LAB_TECH },
    });
    prisma.maintenanceRequest.create.mockResolvedValue({ id: 'maint-1' });

    await service.create(
      {
        equipment_id: 'eq-1',
        requested_by: 'ignored-by-service',
        type: 'CORRECTIVE',
        priority: 'HIGH',
        description: 'Falla de arranque',
      },
      'lab-tech-1',
    );

    expect(prisma.maintenanceRequest.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ requested_by: 'lab-tech-1' }),
      }),
    );
  });

  it('rechaza solicitud cuando el usuario no es responsable contextual', async () => {
    prisma.equipment.findUnique.mockResolvedValue({
      id: 'eq-1',
      area_id: 'area-lab',
      area: { id: 'area-lab', type: 'LAB', responsible_user_id: 'lab-tech-1' },
    });
    prisma.user.findUnique.mockResolvedValue({
      id: 'dept-head-1',
      area_id: 'area-dept',
      role: { name: RoleName.DEPT_HEAD },
    });

    await expect(
      service.create(
        {
          equipment_id: 'eq-1',
          requested_by: 'ignored-by-service',
          type: 'CORRECTIVE',
          priority: 'HIGH',
          description: 'Falla de arranque',
        },
        'dept-head-1',
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rechaza asignación si el usuario no es TECH', async () => {
    prisma.maintenanceRequest.findUnique.mockResolvedValue({
      id: 'maint-1',
      status: 'APPROVED',
      equipment: { area: null },
      requester: null,
      assignee: null,
    });
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-1',
      role: { name: RoleName.LAB_TECH },
    });

    await expect(service.assign('maint-1', { assigned_to: 'user-1' })).rejects.toBeInstanceOf(BadRequestException);
  });

  it('acota listados al área contextual para LAB_TECH', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'lab-tech-1',
      area_id: 'area-lab',
      role: { name: RoleName.LAB_TECH },
      area: { id: 'area-lab' },
    });
    prisma.maintenanceRequest.findMany.mockResolvedValue([]);

    await service.findAll(undefined, undefined, undefined, undefined, 'lab-tech-1', RoleName.LAB_TECH);

    expect(prisma.maintenanceRequest.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          requested_by: 'lab-tech-1',
          equipment: { area_id: 'area-lab' },
        }),
      }),
    );
  });
});
