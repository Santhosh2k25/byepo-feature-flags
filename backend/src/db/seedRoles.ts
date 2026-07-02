import { Role } from '../models/Role';
import { Role as RoleName } from '../types/roles';

const DEFAULT_ROLES = [
  {
    name: RoleName.SUPER_ADMIN,
    description: 'Platform super administrator (config-based login)',
  },
  {
    name: RoleName.ORG_ADMIN,
    description: 'Organization administrator — manages feature flags',
  },
  {
    name: RoleName.END_USER,
    description: 'End user — checks feature flag status',
  },
];

export async function seedRoles(): Promise<void> {
  for (const role of DEFAULT_ROLES) {
    await Role.updateOne({ name: role.name }, { $setOnInsert: role }, { upsert: true });
  }
  console.log('Roles seeded');
}
