import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { User } from '../models/User';
import { Role as RoleModel, IRole } from '../models/Role';
import { Organization } from '../models/Organization';
import { Role, JwtPayload } from '../types/roles';

const SALT_ROUNDS = 10;

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: '24h' });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, env.jwtSecret) as JwtPayload;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function loginSuperAdmin(email: string, password: string): string | null {
  if (email === env.superAdminEmail && password === env.superAdminPassword) {
    return signToken({ role: Role.SUPER_ADMIN });
  }
  return null;
}

async function findRoleByName(roleName: Role.ORG_ADMIN | Role.END_USER) {
  const role = await RoleModel.findOne({ name: roleName });
  if (!role) {
    throw new Error('Role not found');
  }
  return role;
}

function formatUserResponse(
  user: { _id: unknown; email: string; organizationId: unknown },
  role: IRole
) {
  return {
    id: user._id,
    email: user.email,
    role: role.name,
    organizationId: user.organizationId,
  };
}

export async function signupUser(
  email: string,
  password: string,
  organizationId: string,
  roleName: Role.ORG_ADMIN | Role.END_USER
) {
  const org = await Organization.findById(organizationId);
  if (!org) {
    throw new Error('Organization not found');
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new Error('Email already registered');
  }

  const role = await findRoleByName(roleName);
  const passwordHash = await hashPassword(password);
  const user = await User.create({
    email: email.toLowerCase(),
    passwordHash,
    roleId: role._id,
    organizationId,
  });

  const token = signToken({
    userId: user._id.toString(),
    role: role.name,
    organizationId: user.organizationId.toString(),
  });

  return {
    token,
    user: formatUserResponse(user, role),
  };
}

export async function loginUser(email: string, password: string) {
  const user = await User.findOne({ email: email.toLowerCase() }).populate<{ roleId: IRole }>('roleId');
  if (!user) {
    throw new Error('Invalid credentials');
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    throw new Error('Invalid credentials');
  }

  const role = user.roleId;
  const token = signToken({
    userId: user._id.toString(),
    role: role.name,
    organizationId: user.organizationId.toString(),
  });

  return {
    token,
    user: formatUserResponse(user, role),
  };
}
