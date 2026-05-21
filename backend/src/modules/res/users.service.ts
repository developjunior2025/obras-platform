import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ResUser } from './entities/res-user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(ResUser)
    private readonly userRepository: Repository<ResUser>,
  ) {}

  async findAll() {
    const users = await this.userRepository.find({
      relations: { partner: true, groups: true },
    });
    return users.map(u => ({
      id: u.id,
      name: u.partner?.name || 'Usuario ' + u.id,
      email: u.partner?.email || u.login,
      active: true,
      role: u.actor_type,
      groups: u.groups || [],
    }));
  }

  async getProfile(userId: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: { partner: true },
    });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return user.partner;
  }

  async updateProfile(userId: number, updateProfileDto: any) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: { partner: true },
    });
    if (!user || !user.partner) {
      throw new NotFoundException('Perfil de contratista no encontrado');
    }

    const partner = user.partner;
    if (updateProfileDto.name !== undefined) partner.name = updateProfileDto.name;
    if (updateProfileDto.city !== undefined) partner.city = updateProfileDto.city;
    if (updateProfileDto.category !== undefined) partner.category = updateProfileDto.category;
    if (updateProfileDto.image_url !== undefined) partner.image_url = updateProfileDto.image_url;
    if (updateProfileDto.description !== undefined) partner.description = updateProfileDto.description;

    if (updateProfileDto.latitude !== undefined) partner.latitude = Number(updateProfileDto.latitude);
    if (updateProfileDto.longitude !== undefined) partner.longitude = Number(updateProfileDto.longitude);

    await this.userRepository.manager.save(partner);
    return partner;
  }
}
