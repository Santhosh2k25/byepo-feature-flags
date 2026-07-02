import { FeatureFlag } from '../models/FeatureFlag';

export async function listFlagsForOrg(organizationId: string) {
  return FeatureFlag.find({ organizationId }).sort({ createdAt: -1 });
}

export async function createFlag(
  organizationId: string,
  featureKey: string,
  enabled: boolean,
  description?: string
) {
  return FeatureFlag.create({
    organizationId,
    featureKey: featureKey.trim(),
    enabled,
    description,
  });
}

export async function updateFlag(
  flagId: string,
  organizationId: string,
  updates: { enabled?: boolean; description?: string }
) {
  const flag = await FeatureFlag.findOne({ _id: flagId, organizationId });
  if (!flag) {
    return null;
  }

  if (updates.enabled !== undefined) flag.enabled = updates.enabled;
  if (updates.description !== undefined) flag.description = updates.description;
  await flag.save();
  return flag;
}

export async function deleteFlag(flagId: string, organizationId: string) {
  return FeatureFlag.findOneAndDelete({ _id: flagId, organizationId });
}

export async function checkFlag(organizationId: string, featureKey: string) {
  const flag = await FeatureFlag.findOne({
    organizationId,
    featureKey: featureKey.trim(),
  });

  if (!flag) {
    return { featureKey: featureKey.trim(), enabled: false, exists: false };
  }

  return { featureKey: flag.featureKey, enabled: flag.enabled, exists: true };
}
