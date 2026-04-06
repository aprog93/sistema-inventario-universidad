import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../config/prisma.service';
import { CreateCategoryDto, UpdateCategoryDto } from '@inventario/shared';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(search?: string) {
    return this.prisma.category.findMany({
      where: {
        is_active: true,
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { code: { contains: search, mode: 'insensitive' } },
          ],
        }),
      },
    });
  }

  async findById(id: string) {
    const cat = await this.prisma.category.findUnique({ where: { id } });
    if (!cat) throw new NotFoundException('Categoría no encontrada');
    return cat;
  }

  async create(dto: CreateCategoryDto) {
    const existing = await this.prisma.category.findUnique({ where: { code: dto.code } });
    if (existing) throw new ConflictException('El código de categoría ya existe');
    return this.prisma.category.create({ data: dto });
  }

  async update(id: string, dto: UpdateCategoryDto) {
    await this.findById(id);
    return this.prisma.category.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findById(id);
    const equipmentCount = await this.prisma.equipment.count({ where: { category_id: id } });
    if (equipmentCount > 0) throw new ConflictException('No se puede eliminar una categoría con equipos asociados');
    return this.prisma.category.update({ where: { id }, data: { is_active: false } });
  }
}
