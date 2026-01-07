import mongoose, { Document, Schema } from 'mongoose';
import { ConversationStateType } from '../../config/constants';

export interface IConversationContext {
  currentDealId?: string;
  selectedItems?: Array<{
    catalogItemId: string;
    name: string;
    quantity: number;
    price: number;
  }>;
  deliveryDate?: string;
  deliveryLocation?: string;
  notes?: string;
  lastMessageId?: number;
  [key: string]: any;
}

export interface IConversationState extends Document {
  telegramId: string;
  state: ConversationStateType;
  context: IConversationContext;
  updatedAt: Date;
}

const ConversationStateSchema = new Schema<IConversationState>(
  {
    telegramId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    state: {
      type: String,
      required: true,
      default: 'idle',
    },
    context: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

export const ConversationState = mongoose.model<IConversationState>(
  'ConversationState',
  ConversationStateSchema
);
