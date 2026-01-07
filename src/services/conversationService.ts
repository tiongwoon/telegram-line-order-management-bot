import {
  ConversationState,
  IConversationState,
  IConversationContext,
} from '../database/models/ConversationState';
import { ConversationState as States } from '../config/constants';
import { logger } from '../utils/logger';

export class ConversationService {
  async getOrCreateState(telegramId: string): Promise<IConversationState> {
    try {
      let state = await ConversationState.findOne({ telegramId });

      if (!state) {
        state = await ConversationState.create({
          telegramId,
          state: States.IDLE,
          context: {},
        });
      }

      return state;
    } catch (error) {
      logger.error('Error in getOrCreateState:', error);
      throw error;
    }
  }

  async setState(telegramId: string, state: string): Promise<void> {
    try {
      await ConversationState.findOneAndUpdate(
        { telegramId },
        { state },
        { upsert: true }
      );
    } catch (error) {
      logger.error('Error in setState:', error);
      throw error;
    }
  }

  async updateContext(
    telegramId: string,
    contextUpdates: Partial<IConversationContext>
  ): Promise<void> {
    try {
      const state = await this.getOrCreateState(telegramId);
      state.context = { ...state.context, ...contextUpdates };
      await state.save();
    } catch (error) {
      logger.error('Error in updateContext:', error);
      throw error;
    }
  }

  async clearContext(telegramId: string): Promise<void> {
    try {
      await ConversationState.findOneAndUpdate(
        { telegramId },
        { context: {}, state: States.IDLE },
        { upsert: true }
      );
    } catch (error) {
      logger.error('Error in clearContext:', error);
      throw error;
    }
  }

  async getContext(telegramId: string): Promise<IConversationContext> {
    try {
      const state = await this.getOrCreateState(telegramId);
      return state.context;
    } catch (error) {
      logger.error('Error in getContext:', error);
      throw error;
    }
  }

  async getCurrentState(telegramId: string): Promise<string> {
    try {
      const state = await this.getOrCreateState(telegramId);
      return state.state;
    } catch (error) {
      logger.error('Error in getCurrentState:', error);
      throw error;
    }
  }
}

export const conversationService = new ConversationService();
