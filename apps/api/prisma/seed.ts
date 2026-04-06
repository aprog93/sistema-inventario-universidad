import { PrismaClient, AreaType, EquipmentStatus, LocationType, LoanStatus, MaintenanceStatus, MaintenanceType, Priority, RoleName } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const DEFAULT_PASSWORD = 'Inventario2026!';

async function upsertRoles() {
  const roles = [
    { name: RoleName.ADMIN, description: 'Control total del sistema' },
    { name: RoleName.DEPT_HEAD, description: 'Responsable de áreas tipo departamento' },
    { name: RoleName.TECH, description: 'Técnico general de mantenimiento' },
    { name: RoleName.LAB_TECH, description: 'Responsable de laboratorios' },
    { name: RoleName.AUDITOR, description: 'Acceso de solo lectura' },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: { description: role.description },
      create: role,
    });
  }
}

async function upsertCategories() {
  const categories = [
    { code: 'LAPTOP', name: 'Laptop', description: 'Equipos portátiles', icon: 'laptop' },
    { code: 'DESKTOP', name: 'PC de escritorio', description: 'Equipos de escritorio', icon: 'monitor' },
    { code: 'PROJECTOR', name: 'Proyector', description: 'Equipos de proyección', icon: 'projector' },
    { code: 'SWITCH', name: 'Switch', description: 'Equipos de red', icon: 'network' },
    { code: 'PRINTER', name: 'Impresora', description: 'Periféricos de impresión', icon: 'printer' },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { code: category.code },
      update: category,
      create: category,
    });
  }
}

async function upsertAreas() {
  const engineering = await prisma.area.upsert({
    where: { code: 'DEP-ING' },
    update: {
      name: 'Departamento de Ingeniería',
      description: 'Área académica general de ingeniería',
      type: AreaType.DEPARTMENT,
    },
    create: {
      name: 'Departamento de Ingeniería',
      code: 'DEP-ING',
      description: 'Área académica general de ingeniería',
      type: AreaType.DEPARTMENT,
    },
  });

  const systemsLab = await prisma.area.upsert({
    where: { code: 'LAB-SIS-01' },
    update: {
      name: 'Laboratorio de Informática 1',
      description: 'Laboratorio principal de prácticas de sistemas',
      type: AreaType.LAB,
      parent_id: engineering.id,
    },
    create: {
      name: 'Laboratorio de Informática 1',
      code: 'LAB-SIS-01',
      description: 'Laboratorio principal de prácticas de sistemas',
      type: AreaType.LAB,
      parent_id: engineering.id,
    },
  });

  const library = await prisma.area.upsert({
    where: { code: 'DEP-BIB' },
    update: {
      name: 'Biblioteca Central',
      description: 'Área administrativa de biblioteca',
      type: AreaType.DEPARTMENT,
    },
    create: {
      name: 'Biblioteca Central',
      code: 'DEP-BIB',
      description: 'Área administrativa de biblioteca',
      type: AreaType.DEPARTMENT,
    },
  });

  return { engineering, systemsLab, library };
}

async function upsertUsers(areas: Awaited<ReturnType<typeof upsertAreas>>) {
  const password_hash = await bcrypt.hash(DEFAULT_PASSWORD, 12);
  const roles = await prisma.role.findMany();
  const roleMap = new Map(roles.map((role) => [role.name, role.id]));

  const admin = await prisma.user.upsert({
    where: { email: 'admin@universidad.edu' },
    update: {
      first_name: 'Admin',
      last_name: 'Sistema',
      role_id: roleMap.get(RoleName.ADMIN)!,
      area_id: null,
      password_hash,
      is_active: true,
    },
    create: {
      email: 'admin@universidad.edu',
      first_name: 'Admin',
      last_name: 'Sistema',
      role_id: roleMap.get(RoleName.ADMIN)!,
      area_id: null,
      password_hash,
      is_active: true,
    },
  });

  const deptHead = await prisma.user.upsert({
    where: { email: 'jefatura.ingenieria@universidad.edu' },
    update: {
      first_name: 'María',
      last_name: 'Gómez',
      role_id: roleMap.get(RoleName.DEPT_HEAD)!,
      area_id: areas.engineering.id,
      password_hash,
      is_active: true,
    },
    create: {
      email: 'jefatura.ingenieria@universidad.edu',
      first_name: 'María',
      last_name: 'Gómez',
      role_id: roleMap.get(RoleName.DEPT_HEAD)!,
      area_id: areas.engineering.id,
      password_hash,
      is_active: true,
    },
  });

  const labTech = await prisma.user.upsert({
    where: { email: 'labtech.sistemas@universidad.edu' },
    update: {
      first_name: 'Lucía',
      last_name: 'Pérez',
      role_id: roleMap.get(RoleName.LAB_TECH)!,
      area_id: areas.systemsLab.id,
      password_hash,
      is_active: true,
    },
    create: {
      email: 'labtech.sistemas@universidad.edu',
      first_name: 'Lucía',
      last_name: 'Pérez',
      role_id: roleMap.get(RoleName.LAB_TECH)!,
      area_id: areas.systemsLab.id,
      password_hash,
      is_active: true,
    },
  });

  const tech = await prisma.user.upsert({
    where: { email: 'tech.soporte@universidad.edu' },
    update: {
      first_name: 'Carlos',
      last_name: 'Ruiz',
      role_id: roleMap.get(RoleName.TECH)!,
      area_id: null,
      password_hash,
      is_active: true,
    },
    create: {
      email: 'tech.soporte@universidad.edu',
      first_name: 'Carlos',
      last_name: 'Ruiz',
      role_id: roleMap.get(RoleName.TECH)!,
      area_id: null,
      password_hash,
      is_active: true,
    },
  });

  const auditor = await prisma.user.upsert({
    where: { email: 'auditoria@universidad.edu' },
    update: {
      first_name: 'Elena',
      last_name: 'Suárez',
      role_id: roleMap.get(RoleName.AUDITOR)!,
      area_id: null,
      password_hash,
      is_active: true,
    },
    create: {
      email: 'auditoria@universidad.edu',
      first_name: 'Elena',
      last_name: 'Suárez',
      role_id: roleMap.get(RoleName.AUDITOR)!,
      area_id: null,
      password_hash,
      is_active: true,
    },
  });

  await prisma.area.update({ where: { id: areas.engineering.id }, data: { responsible_user_id: deptHead.id } });
  await prisma.area.update({ where: { id: areas.systemsLab.id }, data: { responsible_user_id: labTech.id } });

  return { admin, deptHead, labTech, tech, auditor };
}

async function upsertLocations(areas: Awaited<ReturnType<typeof upsertAreas>>) {
  const buildingA = await prisma.location.upsert({
    where: { id: '11111111-1111-1111-1111-111111111111' },
    update: {
      name: 'Edificio A',
      type: LocationType.BUILDING,
      building: 'Edificio A',
      area_id: areas.engineering.id,
    },
    create: {
      id: '11111111-1111-1111-1111-111111111111',
      name: 'Edificio A',
      type: LocationType.BUILDING,
      building: 'Edificio A',
      area_id: areas.engineering.id,
    },
  });

  const labRoom = await prisma.location.upsert({
    where: { id: '22222222-2222-2222-2222-222222222222' },
    update: {
      name: 'Laboratorio 201',
      type: LocationType.ROOM,
      building: 'Edificio A',
      floor: '2',
      room: '201',
      area_id: areas.systemsLab.id,
      parent_id: buildingA.id,
    },
    create: {
      id: '22222222-2222-2222-2222-222222222222',
      name: 'Laboratorio 201',
      type: LocationType.ROOM,
      building: 'Edificio A',
      floor: '2',
      room: '201',
      area_id: areas.systemsLab.id,
      parent_id: buildingA.id,
    },
  });

  const libraryRoom = await prisma.location.upsert({
    where: { id: '33333333-3333-3333-3333-333333333333' },
    update: {
      name: 'Biblioteca 101',
      type: LocationType.ROOM,
      building: 'Edificio B',
      floor: '1',
      room: '101',
      area_id: areas.library.id,
    },
    create: {
      id: '33333333-3333-3333-3333-333333333333',
      name: 'Biblioteca 101',
      type: LocationType.ROOM,
      building: 'Edificio B',
      floor: '1',
      room: '101',
      area_id: areas.library.id,
    },
  });

  return { buildingA, labRoom, libraryRoom };
}

async function upsertEquipment(areas: Awaited<ReturnType<typeof upsertAreas>>, locations: Awaited<ReturnType<typeof upsertLocations>>) {
  const categories = await prisma.category.findMany();
  const categoryByCode = new Map(categories.map((category) => [category.code, category.id]));

  const laptop = await prisma.equipment.upsert({
    where: { inventory_number: 'INV-2026-001' },
    update: {
      name: 'Laptop Dell XPS 15',
      category_id: categoryByCode.get('LAPTOP')!,
      area_id: areas.engineering.id,
      location_id: locations.libraryRoom.id,
      status: EquipmentStatus.OPERATIONAL,
    },
    create: {
      inventory_number: 'INV-2026-001',
      name: 'Laptop Dell XPS 15',
      description: 'Equipo para gestión administrativa',
      serial_number: 'DLXPS15001',
      category_id: categoryByCode.get('LAPTOP')!,
      area_id: areas.engineering.id,
      location_id: locations.libraryRoom.id,
      status: EquipmentStatus.OPERATIONAL,
    },
  });

  const desktop = await prisma.equipment.upsert({
    where: { inventory_number: 'INV-2026-002' },
    update: {
      name: 'PC Laboratorio Lenovo',
      category_id: categoryByCode.get('DESKTOP')!,
      area_id: areas.systemsLab.id,
      location_id: locations.labRoom.id,
      status: EquipmentStatus.DEFECTIVE,
    },
    create: {
      inventory_number: 'INV-2026-002',
      name: 'PC Laboratorio Lenovo',
      description: 'Equipo de práctica del laboratorio',
      serial_number: 'LENLAB002',
      category_id: categoryByCode.get('DESKTOP')!,
      area_id: areas.systemsLab.id,
      location_id: locations.labRoom.id,
      status: EquipmentStatus.DEFECTIVE,
    },
  });

  const projector = await prisma.equipment.upsert({
    where: { inventory_number: 'INV-2026-003' },
    update: {
      name: 'Proyector Epson Aula Magna',
      category_id: categoryByCode.get('PROJECTOR')!,
      area_id: areas.engineering.id,
      location_id: locations.buildingA.id,
      status: EquipmentStatus.OPERATIONAL,
    },
    create: {
      inventory_number: 'INV-2026-003',
      name: 'Proyector Epson Aula Magna',
      description: 'Proyector institucional',
      serial_number: 'EPSAULA003',
      category_id: categoryByCode.get('PROJECTOR')!,
      area_id: areas.engineering.id,
      location_id: locations.buildingA.id,
      status: EquipmentStatus.OPERATIONAL,
    },
  });

  return { laptop, desktop, projector };
}

async function seedOperationalExamples(users: Awaited<ReturnType<typeof upsertUsers>>, equipment: Awaited<ReturnType<typeof upsertEquipment>>, areas: Awaited<ReturnType<typeof upsertAreas>>) {
  const existingMaintenance = await prisma.maintenanceRequest.findFirst({
    where: {
      equipment_id: equipment.desktop.id,
      description: 'La PC del laboratorio presenta fallas de arranque',
    },
  });

  if (!existingMaintenance) {
    await prisma.maintenanceRequest.create({
      data: {
        equipment_id: equipment.desktop.id,
        requested_by: users.labTech.id,
        assigned_to: users.tech.id,
        type: MaintenanceType.CORRECTIVE,
        priority: Priority.HIGH,
        description: 'La PC del laboratorio presenta fallas de arranque',
        status: MaintenanceStatus.ASSIGNED,
      },
    });
  }

  const existingLoan = await prisma.equipmentLoan.findFirst({
    where: {
      equipment_id: equipment.projector.id,
      borrower_name: 'Prof. Ricardo Molina',
      status: LoanStatus.ACTIVE,
    },
  });

  if (!existingLoan) {
    await prisma.equipmentLoan.create({
      data: {
        equipment_id: equipment.projector.id,
        borrower_name: 'Prof. Ricardo Molina',
        borrower_email: 'ricardo.molina@universidad.edu',
        start_date: new Date(),
        expected_return_date: new Date(Date.now() + 5 * 86400000),
        status: LoanStatus.ACTIVE,
        created_by: users.deptHead.id,
        notes: 'Préstamo para exposición en aula magna',
      },
    });

    await prisma.equipment.update({
      where: { id: equipment.projector.id },
      data: { status: EquipmentStatus.ON_LOAN },
    });
  }

  const existingMovement = await prisma.equipmentAssignment.findFirst({
    where: {
      equipment_id: equipment.desktop.id,
      from_area_id: areas.engineering.id,
      to_area_id: areas.systemsLab.id,
      reason: 'Asignación inicial al laboratorio de informática',
    },
  });

  if (!existingMovement) {
    await prisma.equipmentAssignment.create({
      data: {
        equipment_id: equipment.desktop.id,
        from_area_id: areas.engineering.id,
        to_area_id: areas.systemsLab.id,
        performed_by: users.deptHead.id,
        reason: 'Asignación inicial al laboratorio de informática',
        from_department_id: null,
        to_department_id: null,
      },
    });
  }
}

async function main() {
  console.log('Iniciando seed del sistema de inventario...');

  await upsertRoles();
  await upsertCategories();
  const areas = await upsertAreas();
  const users = await upsertUsers(areas);
  const locations = await upsertLocations(areas);
  const equipment = await upsertEquipment(areas, locations);
  await seedOperationalExamples(users, equipment, areas);

  console.log('Seed completado correctamente.');
  console.log('Usuarios demo:');
  console.log('  admin@universidad.edu');
  console.log('  jefatura.ingenieria@universidad.edu');
  console.log('  labtech.sistemas@universidad.edu');
  console.log('  tech.soporte@universidad.edu');
  console.log('  auditoria@universidad.edu');
  console.log(`Contraseña demo: ${DEFAULT_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error('Error ejecutando seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
