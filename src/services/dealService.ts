import { Deal, IDeal, IDealItem } from '../database/models/Deal';
import { DealStatus } from '../config/constants';
import { logger } from '../utils/logger';
import { config } from '../config';

export class DealService {
  async createDeal(data: {
    customerId: string;
    customerName?: string;
    customerTelegramId: string;
    items: IDealItem[];
    notes?: string;
    deliveryDate?: string;
    deliveryLocation?: string;
  }): Promise<IDeal> {
    try {
      const totalAmount = data.items.reduce(
        (sum, item) => sum + item.quantity * item.agreedPrice,
        0
      );

      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + config.app.supplierResponseTimeoutHours);

      const deal = await Deal.create({
        ...data,
        totalAmount,
        status: DealStatus.DRAFT,
        expiresAt,
      });

      logger.info(`Created new deal: ${deal._id}`);
      return deal;
    } catch (error) {
      logger.error('Error in createDeal:', error);
      throw error;
    }
  }

  async getDealById(dealId: string): Promise<IDeal | null> {
    try {
      return await Deal.findById(dealId);
    } catch (error) {
      logger.error('Error in getDealById:', error);
      throw error;
    }
  }

  async getCustomerDeals(customerTelegramId: string, limit = 10): Promise<IDeal[]> {
    try {
      return await Deal.find({ customerTelegramId })
        .sort({ createdAt: -1 })
        .limit(limit);
    } catch (error) {
      logger.error('Error in getCustomerDeals:', error);
      throw error;
    }
  }

  async updateDealStatus(dealId: string, status: string): Promise<IDeal | null> {
    try {
      const deal = await Deal.findByIdAndUpdate(
        dealId,
        { status },
        { new: true }
      );
      logger.info(`Updated deal ${dealId} status to ${status}`);
      return deal;
    } catch (error) {
      logger.error('Error in updateDealStatus:', error);
      throw error;
    }
  }

  async confirmDeal(dealId: string): Promise<IDeal | null> {
    try {
      return await this.updateDealStatus(dealId, DealStatus.CUSTOMER_CONFIRMED);
    } catch (error) {
      logger.error('Error in confirmDeal:', error);
      throw error;
    }
  }

  async markAsSentToSuppliers(dealId: string, lineMessageId: string): Promise<IDeal | null> {
    try {
      const deal = await Deal.findByIdAndUpdate(
        dealId,
        {
          status: DealStatus.SENT_TO_SUPPLIERS,
          lineMessageId,
        },
        { new: true }
      );
      logger.info(`Marked deal ${dealId} as sent to suppliers`);
      return deal;
    } catch (error) {
      logger.error('Error in markAsSentToSuppliers:', error);
      throw error;
    }
  }

  async acceptDeal(
    dealId: string,
    supplierName: string,
    response?: string
  ): Promise<IDeal | null> {
    try {
      const deal = await Deal.findByIdAndUpdate(
        dealId,
        {
          status: DealStatus.SUPPLIER_ACCEPTED,
          supplierRespondedBy: supplierName,
          supplierResponse: response,
          supplierRespondedAt: new Date(),
        },
        { new: true }
      );
      logger.info(`Deal ${dealId} accepted by ${supplierName}`);
      return deal;
    } catch (error) {
      logger.error('Error in acceptDeal:', error);
      throw error;
    }
  }

  async rejectDeal(
    dealId: string,
    supplierName: string,
    response?: string
  ): Promise<IDeal | null> {
    try {
      const deal = await Deal.findByIdAndUpdate(
        dealId,
        {
          status: DealStatus.SUPPLIER_REJECTED,
          supplierRespondedBy: supplierName,
          supplierResponse: response,
          supplierRespondedAt: new Date(),
        },
        { new: true }
      );
      logger.info(`Deal ${dealId} rejected by ${supplierName}`);
      return deal;
    } catch (error) {
      logger.error('Error in rejectDeal:', error);
      throw error;
    }
  }

  async markReminderSent(dealId: string): Promise<IDeal | null> {
    try {
      return await Deal.findByIdAndUpdate(
        dealId,
        { reminderSentAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Error in markReminderSent:', error);
      throw error;
    }
  }

  async getDealsNeedingReminder(): Promise<IDeal[]> {
    try {
      const reminderThreshold = new Date();
      reminderThreshold.setHours(
        reminderThreshold.getHours() - config.app.supplierReminderHours
      );

      return await Deal.find({
        status: DealStatus.SENT_TO_SUPPLIERS,
        reminderSentAt: null,
        createdAt: { $lte: reminderThreshold },
      });
    } catch (error) {
      logger.error('Error in getDealsNeedingReminder:', error);
      throw error;
    }
  }

  async getExpiredDeals(): Promise<IDeal[]> {
    try {
      return await Deal.find({
        status: DealStatus.SENT_TO_SUPPLIERS,
        expiresAt: { $lte: new Date() },
      });
    } catch (error) {
      logger.error('Error in getExpiredDeals:', error);
      throw error;
    }
  }

  async expireDeal(dealId: string): Promise<IDeal | null> {
    try {
      return await this.updateDealStatus(dealId, DealStatus.EXPIRED);
    } catch (error) {
      logger.error('Error in expireDeal:', error);
      throw error;
    }
  }
}

export const dealService = new DealService();
