import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IFeatureFlag extends Document {
  organizationId: Types.ObjectId;
  featureKey: string;
  enabled: boolean;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const featureFlagSchema = new Schema<IFeatureFlag>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    featureKey: { type: String, required: true, trim: true },
    enabled: { type: Boolean, default: false },
    description: { type: String, trim: true },
  },
  { timestamps: true }
);

featureFlagSchema.index({ organizationId: 1, featureKey: 1 }, { unique: true });

export const FeatureFlag = mongoose.model<IFeatureFlag>('FeatureFlag', featureFlagSchema);
