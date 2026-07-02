export enum Role {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ORG_ADMIN = 'ORG_ADMIN',
  END_USER = 'END_USER',
}

export interface JwtPayload {
  userId?: string;
  role: Role;
  organizationId?: string;
}
