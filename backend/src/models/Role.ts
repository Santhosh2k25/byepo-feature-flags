import mongoose, { Document, Schema } from 'mongoose';
import { Role as RoleName } from '../types/roles';

export interface IRole extends Document {
  name: RoleName;
  description?: string;
  createdAt: Date;
}

const roleSchema = new Schema<IRole>(
  {
    name: {
      type: String,
      enum: Object.values(RoleName),
      required: true,
      unique: true,
    },
    description: { type: String, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Role = mongoose.model<IRole>('Role', roleSchema);
