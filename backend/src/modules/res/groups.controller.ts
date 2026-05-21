import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { GroupsService } from './groups.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { ActorType } from './entities/res-user.entity';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('res/groups')
export class GroupsController {
  constructor(private readonly groupsService: GroupsService) {}

  @Get()
  findAll() {
    return this.groupsService.findAll();
  }

  @Post()
  @Roles(ActorType.ADMINISTRATOR, ActorType.CONTRACTOR)
  create(@Body() createGroupDto: any) {
    return this.groupsService.create(createGroupDto);
  }

  @Patch(':id')
  @Roles(ActorType.ADMINISTRATOR, ActorType.CONTRACTOR)
  update(@Param('id') id: string, @Body() updateGroupDto: any) {
    return this.groupsService.update(+id, updateGroupDto);
  }

  @Delete(':id')
  @Roles(ActorType.ADMINISTRATOR, ActorType.CONTRACTOR)
  remove(@Param('id') id: string) {
    return this.groupsService.remove(+id);
  }

  @Get(':id/users')
  getGroupUsers(@Param('id') id: string) {
    return this.groupsService.getGroupUsers(+id);
  }

  @Post(':id/users/:uid')
  @Roles(ActorType.ADMINISTRATOR, ActorType.CONTRACTOR)
  addUserToGroup(@Param('id') id: string, @Param('uid') uid: string) {
    return this.groupsService.addUserToGroup(+id, +uid);
  }

  @Delete(':id/users/:uid')
  @Roles(ActorType.ADMINISTRATOR, ActorType.CONTRACTOR)
  removeUserFromGroup(@Param('id') id: string, @Param('uid') uid: string) {
    return this.groupsService.removeUserFromGroup(+id, +uid);
  }
}
