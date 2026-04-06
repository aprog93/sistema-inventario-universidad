import { BadRequestException, NotFoundException } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { LoansService } from './loans.service';

describe('LoansService', () => {
  const prisma = {
    equipmentLoan: {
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

  let service: LoansService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new LoansService(prisma as never);
  });

  it('crea préstamo cuando el usuario tiene responsabilidad contextual', async () => {
    prisma.equipment.findUnique.mockResolvedValue({
      id: 'eq-1',
      status: 'OPERATIONAL',
      area_id: 'area-dept',
      area: { id: 'area-dept', type: 'DEPARTMENT', responsible_user_id: 'head-1' },
    });
    prisma.user.findUnique.mockResolvedValue({
      id: 'head-1',
      area_id: 'area-dept',
      role: { name: RoleName.DEPT_HEAD },
    });
    prisma.$transaction.mockImplementation(async (cb: (tx: typeof prisma) => Promise<unknown>) => cb(prisma as never));
    prisma.equipmentLoan.create.mockResolvedValue({ id: 'loan-1' });

    await service.create(
      {
        equipment_id: 'eq-1',
        created_by: 'ignored-by-service',
        borrower_name: 'Prof. Juan',
        start_date: '2026-04-01',
        expected_return_date: '2026-04-10',
      },
      'head-1',
    );

    expect(prisma.equipmentLoan.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ created_by: 'head-1' }),
      }),
    );
  });

  it('rechaza préstamo si el usuario no tiene responsabilidad contextual', async () => {
    prisma.equipment.findUnique.mockResolvedValue({
      id: 'eq-1',
      status: 'OPERATIONAL',
      area_id: 'area-dept',
      area: { id: 'area-dept', type: 'DEPARTMENT', responsible_user_id: 'head-1' },
    });
    prisma.user.findUnique.mockResolvedValue({
      id: 'lab-tech-1',
      area_id: 'area-lab',
      role: { name: RoleName.LAB_TECH },
    });

    await expect(
      service.create(
        {
          equipment_id: 'eq-1',
          created_by: 'ignored-by-service',
          borrower_name: 'Prof. Juan',
          start_date: '2026-04-01',
          expected_return_date: '2026-04-10',
        },
        'lab-tech-1',
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rechaza devolución si el préstamo no existe', async () => {
    prisma.equipmentLoan.findUnique.mockResolvedValue(null);

    await expect(service.returnLoan('missing-loan')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('acota listados al área contextual para DEPT_HEAD', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'head-1',
      area_id: 'area-dept',
      role: { name: RoleName.DEPT_HEAD },
      area: { id: 'area-dept' },
    });
    prisma.equipmentLoan.findMany.mockResolvedValue([]);

    await service.findAll(undefined, 'head-1', RoleName.DEPT_HEAD);

    expect(prisma.equipmentLoan.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          equipment: { area_id: 'area-dept' },
        }),
      }),
    );
  });
});
