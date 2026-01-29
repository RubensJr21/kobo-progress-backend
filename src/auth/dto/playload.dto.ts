import { UserRoles } from '@shared/users/enum/user-roles.enum';

export class PayloadDTO {
  sub: string;
  name: string;
  role: UserRoles;
}

export class LoggedUser {
  code: string;
  name: string;
  role: UserRoles;
}
