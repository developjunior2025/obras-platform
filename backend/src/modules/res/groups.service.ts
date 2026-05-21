import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ResGroup } from './entities/res-group.entity';
import { ResUser } from './entities/res-user.entity';

@Injectable()
export class GroupsService {
  constructor(
    @InjectRepository(ResGroup)
    private readonly groupRepository: Repository<ResGroup>,
    @InjectRepository(ResUser)
    private readonly userRepository: Repository<ResUser>,
  ) {}

  async findAll() {
    return this.groupRepository.find();
  }

  async create(createGroupDto: any) {
    const group = this.groupRepository.create(createGroupDto);
    return this.groupRepository.save(group);
  }

  async update(id: number, updateGroupDto: any) {
    await this.groupRepository.update(id, updateGroupDto);
    return this.groupRepository.findOne({ where: { id } });
  }

  async remove(id: number) {
    const group = await this.groupRepository.findOne({ where: { id }, relations: { users: true } });
    if (!group) throw new NotFoundException();
    if (group.users && group.users.length > 0) {
      throw new BadRequestException('Cannot delete group with assigned users');
    }
    await this.groupRepository.delete(id);
    return { message: 'Group deleted' };
  }

  async getGroupUsers(id: number) {
    const group = await this.groupRepository.findOne({ where: { id }, relations: { users: true } });
    if (!group) throw new NotFoundException();
    return group.users;
  }

  async addUserToGroup(groupId: number, userId: number) {
    const group = await this.groupRepository.findOne({ where: { id: groupId }, relations: { users: true } });
    const user = await this.userRepository.findOne({ where: { id: userId } });
    
    if (!group || !user) throw new NotFoundException();
    
    group.users.push(user);
    await this.groupRepository.save(group);
    return { message: 'User added to group' };
  }

  async removeUserFromGroup(groupId: number, userId: number) {
    const group = await this.groupRepository.findOne({ where: { id: groupId }, relations: { users: true } });
    if (!group) throw new NotFoundException();
    
    group.users = group.users.filter(u => u.id !== userId);
    await this.groupRepository.save(group);
    return { message: 'User removed from group' };
  }
}
