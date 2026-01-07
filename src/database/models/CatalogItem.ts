import mongoose, { Document, Schema } from 'mongoose';

export interface ICatalogItem extends Document {
  name: string;
  description?: string;
  category?: string;
  price: number;
  imageUrl?: string;
  isActive: boolean;
  keywords: string[];
  createdAt: Date;
  updatedAt: Date;
}

const CatalogItemSchema = new Schema<ICatalogItem>(
  {
    name: {
      type: String,
      required: true,
      index: true,
    },
    description: {
      type: String,
    },
    category: {
      type: String,
      index: true,
    },
    price: {
      type: Number,
      required: true,
    },
    imageUrl: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    keywords: {
      type: [String],
      default: [],
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const CatalogItem = mongoose.model<ICatalogItem>('CatalogItem', CatalogItemSchema);
