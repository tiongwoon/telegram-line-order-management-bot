import mongoose, { Document, Schema } from 'mongoose';

export interface ICustomer extends Document {
  telegramId: string;
  telegramUsername?: string;
  name?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerSchema = new Schema<ICustomer>(
  {
    telegramId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    telegramUsername: {
      type: String,
    },
    name: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export const Customer = mongoose.model<ICustomer>('Customer', CustomerSchema);
