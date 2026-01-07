import { Customer, ICustomer } from '../database/models/Customer';
import { logger } from '../utils/logger';

export class CustomerService {
  async findOrCreateCustomer(
    telegramId: string,
    telegramUsername?: string,
    name?: string
  ): Promise<ICustomer> {
    try {
      let customer = await Customer.findOne({ telegramId });

      if (!customer) {
        customer = await Customer.create({
          telegramId,
          telegramUsername,
          name,
        });
        logger.info(`Created new customer: ${telegramId}`);
      } else {
        if (telegramUsername && customer.telegramUsername !== telegramUsername) {
          customer.telegramUsername = telegramUsername;
          await customer.save();
        }
      }

      return customer;
    } catch (error) {
      logger.error('Error in findOrCreateCustomer:', error);
      throw error;
    }
  }

  async getCustomerById(customerId: string): Promise<ICustomer | null> {
    try {
      return await Customer.findById(customerId);
    } catch (error) {
      logger.error('Error in getCustomerById:', error);
      throw error;
    }
  }

  async getCustomerByTelegramId(telegramId: string): Promise<ICustomer | null> {
    try {
      return await Customer.findOne({ telegramId });
    } catch (error) {
      logger.error('Error in getCustomerByTelegramId:', error);
      throw error;
    }
  }

  async updateCustomer(customerId: string, updates: Partial<ICustomer>): Promise<ICustomer | null> {
    try {
      return await Customer.findByIdAndUpdate(customerId, updates, { new: true });
    } catch (error) {
      logger.error('Error in updateCustomer:', error);
      throw error;
    }
  }
}

export const customerService = new CustomerService();
