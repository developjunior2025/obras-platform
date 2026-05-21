import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { ResUser, ActorType } from '../res/entities/res-user.entity';
import { ResPartner } from '../res/entities/res-partner.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(ResUser)
    private readonly userRepository: Repository<ResUser>,
    @InjectRepository(ResPartner)
    private readonly partnerRepository: Repository<ResPartner>,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: any) {
    const login = registerDto.login || registerDto.email;
    const { password, name, actor_type } = registerDto;

    const existingUser = await this.userRepository.findOne({ where: { login } });
    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create partner
    const partner = this.partnerRepository.create({
      name,
      is_company: actor_type === ActorType.CONTRACTOR,
    });
    await this.partnerRepository.save(partner);

    // Create user
    const user = this.userRepository.create({
      login,
      password: hashedPassword,
      actor_type,
      partner,
    });
    await this.userRepository.save(user);

    const payload = { sub: user.id, login: user.login, actor_type: user.actor_type };

    return {
      message: 'Registration successful',
      access_token: this.jwtService.sign(payload),
      refresh_token: this.jwtService.sign(payload, { expiresIn: '7d' }),
      user: {
        id: user.id,
        login: user.login,
        name: partner.name,
        vat: partner.vat,
        actor_type: user.actor_type,
        permissions: [],
      }
    };
  }

  async login(loginDto: any) {
    const login = loginDto.login || loginDto.email;
    const { password } = loginDto;
    const user = await this.userRepository.findOne({ 
      where: { login },
      relations: { groups: true, partner: true }
    });

    if (!user || !user.active) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password || '');
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Update last login
    user.last_login = new Date();
    await this.userRepository.save(user);

    const payload = { sub: user.id, login: user.login, actor_type: user.actor_type };
    const permissions = user.groups?.flatMap(g => g.permissions || []) || [];

    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: this.jwtService.sign(payload, { expiresIn: '7d' }),
      user: {
        id: user.id,
        login: user.login,
        name: user.partner?.name || user.login,
        vat: user.partner?.vat,
        actor_type: user.actor_type,
        permissions: [...new Set(permissions)], // Unique permissions
      }
    };
  }

  async refresh(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken);
      const user = await this.userRepository.findOne({ 
        where: { id: payload.sub },
        relations: { groups: true }
      });

      if (!user || !user.active) {
        throw new UnauthorizedException();
      }

      const permissions = user.groups?.flatMap(g => g.permissions || []) || [];
      const newPayload = { sub: user.id, login: user.login, actor_type: user.actor_type };

      return {
        access_token: this.jwtService.sign(newPayload),
        // optionally issue a new refresh token
      };
    } catch (e) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: number, token: string) {
    // TODO: Add token to Redis blocklist
    return { message: 'Logged out successfully' };
  }

  async forgotPassword(email: string) {
    const user = await this.userRepository.findOne({ where: { login: email } });
    if (!user) {
      // Do not reveal if user exists
      return { message: 'If the email exists, a recovery link has been sent.' };
    }
    
    // TODO: Generate recovery token and queue BullMQ job for sending email
    return { message: 'If the email exists, a recovery link has been sent.' };
  }

  async resetPassword(resetDto: any) {
    // TODO: Verify token, find user, hash new password, save
    return { message: 'Password reset successfully' };
  }
}
