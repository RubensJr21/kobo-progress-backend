import { UserRoles } from '@auth/users/user/enums/user-roles.enum';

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
