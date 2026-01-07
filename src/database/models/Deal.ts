import mongoose, { Document, Schema } from 'mongoose';
import { DealStatusType } from '../../config/constants';

export interface IDealItem {
  catalogItemId: string;
  name: string;
  quantity: number;
  agreedPrice: number;
}

export interface IDeal extends Document {
  customerId: string;
  customerName?: string;
  customerTelegramId: string;
  items: IDealItem[];
  totalAmount: number;
  status: DealStatusType;
  notes?: string;
  deliveryDate?: string;
  deliveryLocation?: string;
  telegramMessageId?: string;
  lineMessageId?: string;
  supplierResponse?: string;
  supplierRespondedBy?: string;
  supplierRespondedAt?: Date;
  reminderSentAt?: Date;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const DealItemSchema = new Schema<IDealItem>(
  {
    catalogItemId: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    agreedPrice: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const DealSchema = new Schema<IDeal>(
  {
    customerId: {
      type: String,
      required: true,
      index: true,
    },
    customerName: {
      type: String,
    },
    customerTelegramId: {
      type: String,
      required: true,
      index: true,
    },
    items: {
      type: [DealItemSchema],
      required: true,
      validate: {
        validator: (items: IDealItem[]) => items.length > 0,
        message: 'Deal must have at least one item',
      },
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      required: true,
      index: true,
    },
    notes: {
      type: String,
    },
    deliveryDate: {
      type: String,
    },
    deliveryLocation: {
      type: String,
    },
    telegramMessageId: {
      type: String,
    },
    lineMessageId: {
      type: String,
    },
    supplierResponse: {
      type: String,
    },
    supplierRespondedBy: {
      type: String,
    },
    supplierRespondedAt: {
      type: Date,
    },
    reminderSentAt: {
      type: Date,
    },
    expiresAt: {
      type: Date,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Deal = mongoose.model<IDeal>('Deal', DealSchema);
