import { SetMetadata } from '@nestjs/common';
import { ActorType } from '../../modules/res/entities/res-user.entity';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: ActorType[]) => SetMetadata(ROLES_KEY, roles);
