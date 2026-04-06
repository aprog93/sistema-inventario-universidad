import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { LoginDto, AuthResponse, AuthenticatedUser } from '@inventario/shared';
import { PrismaService } from '../../config/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  private async signTokens(user: { id: string; email: string; role: { name: string } }) {
    const payload = { sub: user.id, email: user.email, role: user.role.name };

    const access_token = this.jwtService.sign(payload);
    const refresh_token = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: process.env.JWT_REFRESH_EXPIRATION || '7d',
    });

    return { access_token, refresh_token, expires_in: 900 };
  }

  private async createSession(userId: string, refreshToken: string) {
    const refresh_token_hash = await bcrypt.hash(refreshToken, 10);
    const expires_at = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await this.prisma.userSession.create({
      data: {
        user_id: userId,
        refresh_token_hash,
        expires_at,
      },
    });
  }

  private async findMatchingSession(userId: string, refreshToken: string) {
    const sessions = await this.prisma.userSession.findMany({
      where: {
        user_id: userId,
        expires_at: { gt: new Date() },
      },
      orderBy: { created_at: 'desc' },
    });

    for (const session of sessions) {
      const match = await bcrypt.compare(refreshToken, session.refresh_token_hash);
      if (match) return session;
    }

    return null;
  }

  private mapAuthenticatedUser(user: any): AuthenticatedUser {
    return {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      is_active: user.is_active,
      role: user.role
        ? {
            id: user.role.id,
            name: user.role.name,
          }
        : undefined,
      area: user.area
        ? {
            id: user.area.id,
            name: user.area.name,
            code: user.area.code,
            type: user.area.type,
          }
        : null,
    };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password_hash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (!user.is_active) {
      throw new UnauthorizedException('Usuario inactivo');
    }

    await this.prisma.userSession.deleteMany({
      where: {
        user_id: user.id,
        expires_at: { lt: new Date() },
      },
    });

    const tokens = await this.signTokens(user);
    await this.createSession(user.id, tokens.refresh_token);

    return tokens;
  }

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });

      const session = await this.findMatchingSession(payload.sub, refreshToken);
      if (!session) {
        throw new UnauthorizedException('Sesión inválida');
      }

      const user = await this.usersService.findById(payload.sub);
      if (!user || !user.is_active) {
        throw new UnauthorizedException('Token inválido');
      }

      await this.prisma.userSession.delete({ where: { id: session.id } });
      const tokens = await this.signTokens(user);
      await this.createSession(user.id, tokens.refresh_token);

      return tokens;
    } catch {
      throw new UnauthorizedException('Token inválido');
    }
  }

  async logout(refreshToken: string): Promise<{ success: true }> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });

      const session = await this.findMatchingSession(payload.sub, refreshToken);
      if (session) {
        await this.prisma.userSession.delete({ where: { id: session.id } });
      }
    } catch {
      // noop: logout should be idempotent
    }

    return { success: true };
  }

  async getCurrentUser(accessToken: string): Promise<AuthenticatedUser> {
    try {
      const payload = this.jwtService.verify(accessToken, {
        secret: process.env.JWT_SECRET,
      });

      const user = await this.usersService.findById(payload.sub);
      if (!user || !user.is_active) {
        throw new UnauthorizedException('Usuario inválido');
      }

      return this.mapAuthenticatedUser(user);
    } catch {
      throw new UnauthorizedException('Token inválido');
    }
  }
}
