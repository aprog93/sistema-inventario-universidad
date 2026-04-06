import { PrismaClient, AreaType, EquipmentStatus, LocationType, LoanStatus, MaintenanceStatus, MaintenanceType, Priority, RoleName } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const DEFAULT_PASSWORD = 'Inventario2026!';

async function main() {
  console.log('=== INICIANDO SEED COMPLETO PARA DEMO ===\n');

  // 1. Roles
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
  console.log('Roles: 5');

  // 2. Categorías
  const categories = [
    { code: 'LAPTOP', name: 'Laptop', description: 'Equipos portátiles', icon: 'laptop' },
    { code: 'DESKTOP', name: 'PC de escritorio', description: 'Equipos de escritorio', icon: 'monitor' },
    { code: 'PROJECTOR', name: 'Proyector', description: 'Equipos de proyección', icon: 'projector' },
    { code: 'SWITCH', name: 'Switch', description: 'Equipos de red', icon: 'network' },
    { code: 'PRINTER', name: 'Impresora', description: 'Periféricos de impresión', icon: 'printer' },
    { code: 'SCANNER', name: 'Escáner', description: 'Equipos de digitalización', icon: 'scan' },
    { code: 'SERVER', name: 'Servidor', description: 'Equipos de servidor', icon: 'server' },
    { code: 'ROUTER', name: 'Router', description: 'Equipos de comunicaciones', icon: 'router' },
    { code: 'TABLET', name: 'Tablet', description: 'Dispositivos tablets', icon: 'tablet' },
    { code: 'CAMERA', name: 'Cámara', description: 'Equipos de video y fotografía', icon: 'camera' },
    { code: 'LAB_EQUIP', name: 'Equipo de Laboratorio', description: 'Equipos especializados de laboratorio', icon: 'flask' },
    { code: 'UPS', name: 'UPS', description: 'Sistemas de alimentación ininterrumpida', icon: 'battery' },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { code: cat.code },
      update: cat,
      create: cat,
    });
  }
  console.log('Categorías: 12');

  // 3. Áreas
  const deptIng = await prisma.area.upsert({
    where: { code: 'DEP-ING' },
    update: { name: 'Departamento de Ingeniería', description: 'Área académica de ingeniería', type: AreaType.DEPARTMENT },
    create: { code: 'DEP-ING', name: 'Departamento de Ingeniería', description: 'Área académica de ingeniería', type: AreaType.DEPARTMENT },
  });

  const deptArq = await prisma.area.upsert({
    where: { code: 'DEP-ARQ' },
    update: { name: 'Departamento de Arquitectura', description: 'Área de arquitectura y diseño', type: AreaType.DEPARTMENT },
    create: { code: 'DEP-ARQ', name: 'Departamento de Arquitectura', description: 'Área de arquitectura y diseño', type: AreaType.DEPARTMENT },
  });

  const deptMed = await prisma.area.upsert({
    where: { code: 'DEP-MED' },
    update: { name: 'Facultad de Medicina', description: 'Área de ciencias médicas', type: AreaType.DEPARTMENT },
    create: { code: 'DEP-MED', name: 'Facultad de Medicina', description: 'Área de ciencias médicas', type: AreaType.DEPARTMENT },
  });

  const biblioteca = await prisma.area.upsert({
    where: { code: 'DEP-BIB' },
    update: { name: 'Biblioteca Central', description: 'Servicios bibliotecarios', type: AreaType.DEPARTMENT },
    create: { code: 'DEP-BIB', name: 'Biblioteca Central', description: 'Servicios bibliotecarios', type: AreaType.DEPARTMENT },
  });

  const admin = await prisma.area.upsert({
    where: { code: 'DEP-ADM' },
    update: { name: 'Administración Central', description: 'Área administrativa', type: AreaType.DEPARTMENT },
    create: { code: 'DEP-ADM', name: 'Administración Central', description: 'Área administrativa', type: AreaType.DEPARTMENT },
  });

  const labSis = await prisma.area.upsert({
    where: { code: 'LAB-SIS-01' },
    update: { name: 'Laboratorio de Informática 1', description: 'Laboratorio principal de sistemas', type: AreaType.LAB, parent_id: deptIng.id },
    create: { code: 'LAB-SIS-01', name: 'Laboratorio de Informática 1', description: 'Laboratorio principal de sistemas', type: AreaType.LAB, parent_id: deptIng.id },
  });

  const labSis2 = await prisma.area.upsert({
    where: { code: 'LAB-SIS-02' },
    update: { name: 'Laboratorio de Informática 2', description: 'Laboratorio de redes', type: AreaType.LAB, parent_id: deptIng.id },
    create: { code: 'LAB-SIS-02', name: 'Laboratorio de Informática 2', description: 'Laboratorio de redes', type: AreaType.LAB, parent_id: deptIng.id },
  });

  const labElec = await prisma.area.upsert({
    where: { code: 'LAB-ELEC-01' },
    update: { name: 'Laboratorio de Electrónica', description: 'Laboratorio de circuitos', type: AreaType.LAB, parent_id: deptIng.id },
    create: { code: 'LAB-ELEC-01', name: 'Laboratorio de Electrónica', description: 'Laboratorio de circuitos', type: AreaType.LAB, parent_id: deptIng.id },
  });

  const labArq = await prisma.area.upsert({
    where: { code: 'LAB-ARQ-01' },
    update: { name: 'Taller de Arquitectura', description: 'Taller de diseño y modelado', type: AreaType.LAB, parent_id: deptArq.id },
    create: { code: 'LAB-ARQ-01', name: 'Taller de Arquitectura', description: 'Taller de diseño y modelado', type: AreaType.LAB, parent_id: deptArq.id },
  });

  const labMed = await prisma.area.upsert({
    where: { code: 'LAB-MED-01' },
    update: { name: 'Laboratorio de Simulación', description: 'Laboratorio de simulación médica', type: AreaType.LAB, parent_id: deptMed.id },
    create: { code: 'LAB-MED-01', name: 'Laboratorio de Simulación', description: 'Laboratorio de simulación médica', type: AreaType.LAB, parent_id: deptMed.id },
  });

  console.log('Áreas: 11');

  // 4. Usuarios
  const password_hash = await bcrypt.hash(DEFAULT_PASSWORD, 12);
  const allRoles = await prisma.role.findMany();
  const roleMap = new Map(allRoles.map(r => [r.name, r.id]));

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@universidad.edu' },
    update: { first_name: 'Admin', last_name: 'Sistema', role_id: roleMap.get(RoleName.ADMIN)!, password_hash, is_active: true },
    create: { email: 'admin@universidad.edu', first_name: 'Admin', last_name: 'Sistema', role_id: roleMap.get(RoleName.ADMIN)!, password_hash, is_active: true },
  });

  const jefeIng = await prisma.user.upsert({
    where: { email: 'jefatura.ingenieria@universidad.edu' },
    update: { first_name: 'María', last_name: 'Gómez', role_id: roleMap.get(RoleName.DEPT_HEAD)!, area_id: deptIng.id, password_hash, is_active: true },
    create: { email: 'jefatura.ingenieria@universidad.edu', first_name: 'María', last_name: 'Gómez', role_id: roleMap.get(RoleName.DEPT_HEAD)!, area_id: deptIng.id, password_hash, is_active: true },
  });

  const jefeArq = await prisma.user.upsert({
    where: { email: 'jefatura.arquitectura@universidad.edu' },
    update: { first_name: 'Carlos', last_name: 'Mendoza', role_id: roleMap.get(RoleName.DEPT_HEAD)!, area_id: deptArq.id, password_hash, is_active: true },
    create: { email: 'jefatura.arquitectura@universidad.edu', first_name: 'Carlos', last_name: 'Mendoza', role_id: roleMap.get(RoleName.DEPT_HEAD)!, area_id: deptArq.id, password_hash, is_active: true },
  });

  const jefeMed = await prisma.user.upsert({
    where: { email: 'jefatura.medicina@universidad.edu' },
    update: { first_name: 'Dr. Roberto', last_name: 'Sánchez', role_id: roleMap.get(RoleName.DEPT_HEAD)!, area_id: deptMed.id, password_hash, is_active: true },
    create: { email: 'jefatura.medicina@universidad.edu', first_name: 'Dr. Roberto', last_name: 'Sánchez', role_id: roleMap.get(RoleName.DEPT_HEAD)!, area_id: deptMed.id, password_hash, is_active: true },
  });

  const labTechSis = await prisma.user.upsert({
    where: { email: 'labtech.sistemas@universidad.edu' },
    update: { first_name: 'Lucía', last_name: 'Pérez', role_id: roleMap.get(RoleName.LAB_TECH)!, area_id: labSis.id, password_hash, is_active: true },
    create: { email: 'labtech.sistemas@universidad.edu', first_name: 'Lucía', last_name: 'Pérez', role_id: roleMap.get(RoleName.LAB_TECH)!, area_id: labSis.id, password_hash, is_active: true },
  });

  const labTechElec = await prisma.user.upsert({
    where: { email: 'labtech.electronica@universidad.edu' },
    update: { first_name: 'Diego', last_name: 'Fernández', role_id: roleMap.get(RoleName.LAB_TECH)!, area_id: labElec.id, password_hash, is_active: true },
    create: { email: 'labtech.electronica@universidad.edu', first_name: 'Diego', last_name: 'Fernández', role_id: roleMap.get(RoleName.LAB_TECH)!, area_id: labElec.id, password_hash, is_active: true },
  });

  const tech = await prisma.user.upsert({
    where: { email: 'tech.soporte@universidad.edu' },
    update: { first_name: 'Carlos', last_name: 'Ruiz', role_id: roleMap.get(RoleName.TECH)!, password_hash, is_active: true },
    create: { email: 'tech.soporte@universidad.edu', first_name: 'Carlos', last_name: 'Ruiz', role_id: roleMap.get(RoleName.TECH)!, password_hash, is_active: true },
  });

  const tech2 = await prisma.user.upsert({
    where: { email: 'tech.redes@universidad.edu' },
    update: { first_name: 'Andrés', last_name: 'Torres', role_id: roleMap.get(RoleName.TECH)!, password_hash, is_active: true },
    create: { email: 'tech.redes@universidad.edu', first_name: 'Andrés', last_name: 'Torres', role_id: roleMap.get(RoleName.TECH)!, password_hash, is_active: true },
  });

  const auditor = await prisma.user.upsert({
    where: { email: 'auditoria@universidad.edu' },
    update: { first_name: 'Elena', last_name: 'Suárez', role_id: roleMap.get(RoleName.AUDITOR)!, password_hash, is_active: true },
    create: { email: 'auditoria@universidad.edu', first_name: 'Elena', last_name: 'Suárez', role_id: roleMap.get(RoleName.AUDITOR)!, password_hash, is_active: true },
  });

  // Más usuarios
  for (let i = 1; i <= 10; i++) {
    await prisma.user.upsert({
      where: { email: `usuario${i}@universidad.edu` },
      update: { first_name: `Usuario`, last_name: `${i}`, role_id: roleMap.get(RoleName.LAB_TECH)!, password_hash, is_active: true },
      create: { email: `usuario${i}@universidad.edu`, first_name: `Usuario`, last_name: `${i}`, role_id: roleMap.get(RoleName.LAB_TECH)!, password_hash, is_active: true },
    });
  }

  // Asignar responsables
  await prisma.area.update({ where: { id: deptIng.id }, data: { responsible_user_id: jefeIng.id } });
  await prisma.area.update({ where: { id: deptArq.id }, data: { responsible_user_id: jefeArq.id } });
  await prisma.area.update({ where: { id: deptMed.id }, data: { responsible_user_id: jefeMed.id } });
  await prisma.area.update({ where: { id: labSis.id }, data: { responsible_user_id: labTechSis.id } });
  await prisma.area.update({ where: { id: labElec.id }, data: { responsible_user_id: labTechElec.id } });

  console.log('Usuarios: 18');

  // 5. Ubicaciones
  const edifA = await prisma.location.create({
    data: { id: 'loc-edif-a', name: 'Edificio A - Ingeniería', type: LocationType.BUILDING, building: 'Edificio A', area_id: deptIng.id },
  });

  for (let floor = 1; floor <= 4; floor++) {
    for (let room = 1; room <= 5; room++) {
      const roomId = `loc-a${floor}0${room}`;
      await prisma.location.upsert({
        where: { id: roomId },
        update: { name: `Aula ${floor}0${room}`, type: LocationType.ROOM, building: 'Edificio A', floor: `${floor}`, room: `${floor}0${room}`, area_id: deptIng.id, parent_id: edifA.id },
        create: { id: roomId, name: `Aula ${floor}0${room}`, type: LocationType.ROOM, building: 'Edificio A', floor: `${floor}`, room: `${floor}0${room}`, area_id: deptIng.id, parent_id: edifA.id },
      });
    }
  }

  const lab201 = await prisma.location.upsert({
    where: { id: 'loc-lab-201' },
    update: { name: 'Laboratorio 201', type: LocationType.ROOM, building: 'Edificio A', floor: '2', room: '201', area_id: labSis.id, parent_id: edifA.id },
    create: { id: 'loc-lab-201', name: 'Laboratorio 201', type: LocationType.ROOM, building: 'Edificio A', floor: '2', room: '201', area_id: labSis.id, parent_id: edifA.id },
  });

  const lab202 = await prisma.location.upsert({
    where: { id: 'loc-lab-202' },
    update: { name: 'Laboratorio 202 - Electrónica', type: LocationType.ROOM, building: 'Edificio A', floor: '2', room: '202', area_id: labElec.id, parent_id: edifA.id },
    create: { id: 'loc-lab-202', name: 'Laboratorio 202 - Electrónica', type: LocationType.ROOM, building: 'Edificio A', floor: '2', room: '202', area_id: labElec.id, parent_id: edifA.id },
  });

  const edifB = await prisma.location.create({
    data: { id: 'loc-edif-b', name: 'Edificio B - Arquitectura', type: LocationType.BUILDING, building: 'Edificio B', area_id: deptArq.id },
  });

  const edifC = await prisma.location.create({
    data: { id: 'loc-edif-c', name: 'Edificio C - Medicina', type: LocationType.BUILDING, building: 'Edificio C', area_id: deptMed.id },
  });

  const labMedLoc = await prisma.location.upsert({
    where: { id: 'loc-lab-med' },
    update: { name: 'Laboratorio de Simulación Médica', type: LocationType.ROOM, building: 'Edificio C', floor: '1', room: '101', area_id: labMed.id, parent_id: edifC.id },
    create: { id: 'loc-lab-med', name: 'Laboratorio de Simulación Médica', type: LocationType.ROOM, building: 'Edificio C', floor: '1', room: '101', area_id: labMed.id, parent_id: edifC.id },
  });

  const edifD = await prisma.location.create({
    data: { id: 'loc-edif-d', name: 'Edificio D - Administración', type: LocationType.BUILDING, building: 'Edificio D', area_id: admin.id },
  });

  const bib101 = await prisma.location.upsert({
    where: { id: 'loc-bib-101' },
    update: { name: 'Sala de Lectura 101', type: LocationType.ROOM, building: 'Edificio Biblioteca', floor: '1', room: '101', area_id: biblioteca.id },
    create: { id: 'loc-bib-101', name: 'Sala de Lectura 101', type: LocationType.ROOM, building: 'Edificio Biblioteca', floor: '1', room: '101', area_id: biblioteca.id },
  });

  console.log('Ubicaciones: ~35');

  // 6. Equipos
  const allCats = await prisma.category.findMany();
  const catMap = new Map(allCats.map(c => [c.code, c.id]));

  const equipmentData = [
    { name: 'MacBook Pro 14"', inv: 'INV-LAP-001', serial: 'C02XG0KDJGH5', cat: 'LAPTOP', area: deptIng.id, loc: lab201.id, status: 'OPERATIONAL' },
    { name: 'Dell XPS 15', inv: 'INV-LAP-002', serial: 'DLXPS15002', cat: 'LAPTOP', area: deptIng.id, loc: bib101.id, status: 'OPERATIONAL' },
    { name: 'Lenovo ThinkPad X1', inv: 'INV-LAP-003', serial: 'LNVTPX103', cat: 'LAPTOP', area: labSis.id, loc: lab201.id, status: 'OPERATIONAL' },
    { name: 'HP EliteBook 840', inv: 'INV-LAP-004', serial: 'HPELB8401', cat: 'LAPTOP', area: labSis.id, loc: lab201.id, status: 'OPERATIONAL' },
    { name: 'MacBook Air M2', inv: 'INV-LAP-005', serial: 'C02F1XYZ123', cat: 'LAPTOP', area: deptArq.id, loc: edifB.id, status: 'OPERATIONAL' },
    { name: 'Surface Laptop 4', inv: 'INV-LAP-006', serial: 'SURF4ABC123', cat: 'LAPTOP', area: deptMed.id, loc: labMedLoc.id, status: 'DEFECTIVE' },
    { name: 'Dell Latitude 5520', inv: 'INV-LAP-007', serial: 'DLLAT55207', cat: 'LAPTOP', area: admin.id, loc: edifD.id, status: 'OPERATIONAL' },
    { name: 'Lenovo Yoga 9i', inv: 'INV-LAP-008', serial: 'LNVYOGA91', cat: 'LAPTOP', area: biblioteca.id, loc: bib101.id, status: 'OPERATIONAL' },
    { name: 'PC Dell OptiPlex 7090', inv: 'INV-DESK-001', serial: 'DLOPT70901', cat: 'DESKTOP', area: labSis.id, loc: lab201.id, status: 'OPERATIONAL' },
    { name: 'HP ProDesk 600', inv: 'INV-DESK-002', serial: 'HPPRDK6002', cat: 'DESKTOP', area: labSis.id, loc: lab201.id, status: 'OPERATIONAL' },
    { name: 'Lenovo ThinkCentre M70', inv: 'INV-DESK-003', serial: 'LNVTCM703', cat: 'DESKTOP', area: labElec.id, loc: lab202.id, status: 'DEFECTIVE' },
    { name: 'Dell Precision 3650', inv: 'INV-DESK-004', serial: 'DLPREC3654', cat: 'DESKTOP', area: labArq.id, loc: edifB.id, status: 'OPERATIONAL' },
    { name: 'HP Z2 Tower G9', inv: 'INV-DESK-005', serial: 'HPZ2TG905', cat: 'DESKTOP', area: deptMed.id, loc: labMedLoc.id, status: 'OPERATIONAL' },
    { name: 'Proyector Epson EB-2250U', inv: 'INV-PROJ-001', serial: 'EPSEB22501', cat: 'PROJECTOR', area: deptIng.id, loc: edifA.id, status: 'OPERATIONAL' },
    { name: 'Proyector Sony VPL-PHZ10', inv: 'INV-PROJ-002', serial: 'SNYVPLP102', cat: 'PROJECTOR', area: deptIng.id, loc: edifA.id, status: 'OPERATIONAL' },
    { name: 'Proyector BenQ LH720', inv: 'INV-PROJ-003', serial: 'BNQLH7203', cat: 'PROJECTOR', area: deptArq.id, loc: edifB.id, status: 'UNDER_REPAIR' },
    { name: 'Proyector Panasonic PT-RZ570', inv: 'INV-PROJ-004', serial: 'PNTRZ5704', cat: 'PROJECTOR', area: deptMed.id, loc: edifC.id, status: 'OPERATIONAL' },
    { name: 'HP LaserJet Pro M404n', inv: 'INV-PRINT-001', serial: 'HPLJ4041', cat: 'PRINTER', area: admin.id, loc: edifD.id, status: 'OPERATIONAL' },
    { name: 'Canon imageRUNNER 2520', inv: 'INV-PRINT-002', serial: 'CNIR25202', cat: 'PRINTER', area: biblioteca.id, loc: bib101.id, status: 'DEFECTIVE' },
    { name: 'Epson WorkForce Pro WF-C8690', inv: 'INV-PRINT-003', serial: 'EPWFC8693', cat: 'PRINTER', area: deptIng.id, loc: edifA.id, status: 'OPERATIONAL' },
    { name: 'Cisco Catalyst 2960-X', inv: 'INV-SW-001', serial: 'C2960X01', cat: 'SWITCH', area: labSis.id, loc: lab201.id, status: 'OPERATIONAL' },
    { name: 'HP Aruba 2930F', inv: 'INV-SW-002', serial: 'HPAF29302', cat: 'SWITCH', area: labSis.id, loc: lab201.id, status: 'OPERATIONAL' },
    { name: 'Dell PowerConnect 8024F', inv: 'INV-SW-003', serial: 'DPC80243', cat: 'SWITCH', area: deptArq.id, loc: edifB.id, status: 'OPERATIONAL' },
    { name: 'Dell PowerEdge R740', inv: 'INV-SRV-001', serial: 'DLR74001', cat: 'SERVER', area: admin.id, loc: edifD.id, status: 'OPERATIONAL' },
    { name: 'HP ProLiant DL380 Gen10', inv: 'INV-SRV-002', serial: 'HPDL38010', cat: 'SERVER', area: admin.id, loc: edifD.id, status: 'OPERATIONAL' },
    { name: 'iPad Pro 12.9"', inv: 'INV-TAB-001', serial: 'DMQV2L12', cat: 'TABLET', area: deptMed.id, loc: labMedLoc.id, status: 'OPERATIONAL' },
    { name: 'Samsung Galaxy Tab S7', inv: 'INV-TAB-002', serial: 'R32N2R1K2', cat: 'TABLET', area: labArq.id, loc: edifB.id, status: 'OPERATIONAL' },
    { name: 'Canon EOS R5', inv: 'INV-CAM-001', serial: 'CNR5D1234', cat: 'CAMERA', area: deptArq.id, loc: edifB.id, status: 'OPERATIONAL' },
    { name: 'Sony A7 IV', inv: 'INV-CAM-002', serial: 'SNYA7IV2', cat: 'CAMERA', area: deptMed.id, loc: labMedLoc.id, status: 'OPERATIONAL' },
    { name: 'Osciloscopio Tektronix TBS2000', inv: 'INV-LAB-001', serial: 'TEKTBS21', cat: 'LAB_EQUIP', area: labElec.id, loc: lab202.id, status: 'OPERATIONAL' },
    { name: 'Multímetro Fluke 87V', inv: 'INV-LAB-002', serial: 'FLK87V3', cat: 'LAB_EQUIP', area: labElec.id, loc: lab202.id, status: 'OPERATIONAL' },
    { name: 'Simulador cardiaco Laerdal', inv: 'INV-LAB-003', serial: 'LDSIM03', cat: 'LAB_EQUIP', area: labMed.id, loc: labMedLoc.id, status: 'OPERATIONAL' },
    { name: 'APC Smart-UPS 3000VA', inv: 'INV-UPS-001', serial: 'APC30001', cat: 'UPS', area: admin.id, loc: edifD.id, status: 'OPERATIONAL' },
    { name: 'Eaton 9PX 5000', inv: 'INV-UPS-002', serial: 'EAT9PX52', cat: 'UPS', area: admin.id, loc: edifD.id, status: 'OPERATIONAL' },
    { name: 'Cisco ISR 4331', inv: 'INV-ROU-001', serial: 'CIS43311', cat: 'ROUTER', area: labSis.id, loc: lab201.id, status: 'OPERATIONAL' },
    { name: 'Mikrotik CCR1009', inv: 'INV-ROU-002', serial: 'MKCCR92', cat: 'ROUTER', area: labSis2.id, loc: edifA.id, status: 'OPERATIONAL' },
    { name: 'Epson DS-780N', inv: 'INV-SCAN-001', serial: 'EPDS7801', cat: 'SCANNER', area: biblioteca.id, loc: bib101.id, status: 'OPERATIONAL' },
    { name: 'Fujitsu fi-7160', inv: 'INV-SCAN-002', serial: 'FJFI7162', cat: 'SCANNER', area: admin.id, loc: edifD.id, status: 'OPERATIONAL' },
  ];

  const equipmentIds: string[] = [];

  for (const eq of equipmentData) {
    const created = await prisma.equipment.upsert({
      where: { inventory_number: eq.inv },
      update: { name: eq.name, serial_number: eq.serial, category_id: catMap.get(eq.cat)!, area_id: eq.area, location_id: eq.loc, status: eq.status as EquipmentStatus },
      create: { inventory_number: eq.inv, name: eq.name, serial_number: eq.serial, category_id: catMap.get(eq.cat)!, area_id: eq.area, location_id: eq.loc, status: eq.status as EquipmentStatus },
    });
    equipmentIds.push(created.id);
  }

  console.log('Equipos: 40');

  // 7. Mantenimientos
  const statuses = [MaintenanceStatus.PENDING, MaintenanceStatus.APPROVED, MaintenanceStatus.ASSIGNED, MaintenanceStatus.IN_PROGRESS, MaintenanceStatus.COMPLETED];
  const types = [MaintenanceType.PREVENTIVE, MaintenanceType.CORRECTIVE];
  const priorities = [Priority.LOW, Priority.MEDIUM, Priority.HIGH, Priority.CRITICAL];
  const descriptions = [
    'Equipo no enciende, revisar fuente de poder',
    'Pantalla con píxeles muertos',
    'Sistema operativo lento, requiere reinstalación',
    'Keyboard con teclas dañadas',
    'Batería no carga correctamente',
    'Sobrecalentamiento durante uso prolongado',
    'Puerto USB dañado',
    'Mantenimiento preventivo anual',
    'Limpieza interna y cambio de pasta térmica',
    'Actualización de firmware',
  ];

  for (let i = 0; i < 25; i++) {
    const eqId = equipmentIds[i % equipmentIds.length];
    const requestedBy = i % 2 === 0 ? labTechSis.id : jefeIng.id;
    const assignedTo = i % 3 === 0 ? tech.id : tech2.id;
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const type = types[Math.floor(Math.random() * types.length)];
    const priority = priorities[Math.floor(Math.random() * priorities.length)];
    const description = descriptions[i % descriptions.length];

    await prisma.maintenanceRequest.create({
      data: {
        equipment_id: eqId,
        requested_by: requestedBy,
        assigned_to: status === MaintenanceStatus.PENDING ? null : assignedTo,
        type,
        priority,
        description,
        status,
        scheduled_date: status === MaintenanceStatus.APPROVED || status === MaintenanceStatus.ASSIGNED ? new Date(Date.now() + Math.random() * 7 * 86400000) : null,
        started_at: status === MaintenanceStatus.IN_PROGRESS ? new Date() : null,
        completed_at: status === MaintenanceStatus.COMPLETED ? new Date() : null,
      },
    });
  }
  console.log('Mantenimientos: 25');

  // 8. Préstamos
  const borrowers = [
    { name: 'Dr. Juan Pérez', email: 'juan.perez@universidad.edu' },
    { name: 'Prof. Ana López', email: 'ana.lopez@universidad.edu' },
    { name: 'Ing. Miguel Torres', email: 'miguel.torres@universidad.edu' },
    { name: 'Lic. Carmen Ruiz', email: 'carmen.ruiz@universidad.edu' },
    { name: 'Mg. Fernando Silva', email: 'fernando.silva@universidad.edu' },
  ];
  const loanStatuses = [LoanStatus.ACTIVE, LoanStatus.RETURNED, LoanStatus.OVERDUE];

  for (let i = 0; i < 20; i++) {
    const eqId = equipmentIds[(i + 5) % equipmentIds.length];
    const borrower = borrowers[i % borrowers.length];
    const status = loanStatuses[Math.floor(Math.random() * loanStatuses.length)];
    const startDate = new Date(Date.now() - Math.random() * 30 * 86400000);
    const expectedReturn = new Date(startDate.getTime() + 5 * 86400000);
    const actualReturn = status === LoanStatus.RETURNED ? new Date(expectedReturn.getTime() + Math.random() * 3 * 86400000) : null;

    await prisma.equipmentLoan.create({
      data: {
        equipment_id: eqId,
        borrower_name: borrower.name,
        borrower_email: borrower.email,
        start_date: startDate,
        expected_return_date: expectedReturn,
        actual_return_date: actualReturn,
        status,
        notes: `Préstamo para actividades académicas`,
        created_by: jefeIng.id,
      },
    });

    if (status === LoanStatus.ACTIVE || status === LoanStatus.OVERDUE) {
      await prisma.equipment.update({
        where: { id: eqId },
        data: { status: EquipmentStatus.ON_LOAN },
      });
    }
  }
  console.log('Préstamos: 20');

  // 9. Asignaciones
  const fromAreas = [deptIng.id, deptArq.id, admin.id];
  const toAreas = [labSis.id, labElec.id, labArq.id, labMed.id];
  const reasons = [
    'Asignación para nuevo proyecto de investigación',
    'Equipamiento para laboratorio de prácticas',
    'Reubicación por reorganización de espacios',
    'Necesidad temporal para curso intensivo',
    'Reemplazo de equipo defectuoso',
  ];

  for (let i = 0; i < 15; i++) {
    const eqId = equipmentIds[(i + 10) % equipmentIds.length];
    const performedBy = i % 2 === 0 ? jefeIng.id : jefeArq.id;

    await prisma.equipmentAssignment.create({
      data: {
        equipment_id: eqId,
        from_area_id: fromAreas[i % fromAreas.length],
        to_area_id: toAreas[i % toAreas.length],
        performed_by: performedBy,
        reason: reasons[i % reasons.length],
      },
    });
  }
  console.log('Asignaciones: 15');

  // 10. Audit logs
  const actions = ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT'];
  const entities = ['User', 'Equipment', 'Area', 'Location', 'MaintenanceRequest', 'EquipmentLoan'];
  const userIds = [adminUser.id, jefeIng.id, labTechSis.id, tech.id];

  for (let i = 0; i < 50; i++) {
    await prisma.auditLog.create({
      data: {
        user_id: userIds[Math.floor(Math.random() * userIds.length)],
        action: actions[Math.floor(Math.random() * actions.length)],
        entity_type: entities[Math.floor(Math.random() * entities.length)],
        entity_id: `entity-${Math.floor(Math.random() * 100)}`,
        metadata: { ip: '192.168.1.' + Math.floor(Math.random() * 255) },
        created_at: new Date(Date.now() - Math.random() * 30 * 86400000),
      },
    });
  }
  console.log('Audit logs: 50');

  console.log('\n=== SEED COMPLETADO ===');
  console.log('\nCredenciales de acceso:');
  console.log('  admin@universidad.edu');
  console.log('  jefatura.ingenieria@universidad.edu');
  console.log('  tech.soporte@universidad.edu');
  console.log(`  Contraseña: ${DEFAULT_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error('Error ejecutando seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });