import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ResPartner } from './entities/res-partner.entity';

@Injectable()
export class PartnerService {
  constructor(
    @InjectRepository(ResPartner)
    private readonly partnerRepository: Repository<ResPartner>,
  ) {}

  async findAll() {
    return this.partnerRepository.find({ where: { active: 1 as any } });
  }
}
