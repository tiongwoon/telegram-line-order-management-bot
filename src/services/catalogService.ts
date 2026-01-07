import { CatalogItem, ICatalogItem } from '../database/models/CatalogItem';
import { logger } from '../utils/logger';

export class CatalogService {
  async getAllActiveItems(): Promise<ICatalogItem[]> {
    try {
      return await CatalogItem.find({ isActive: true }).sort({ category: 1, name: 1 });
    } catch (error) {
      logger.error('Error in getAllActiveItems:', error);
      throw error;
    }
  }

  async getItemById(itemId: string): Promise<ICatalogItem | null> {
    try {
      return await CatalogItem.findById(itemId);
    } catch (error) {
      logger.error('Error in getItemById:', error);
      throw error;
    }
  }

  async searchItems(query: string): Promise<ICatalogItem[]> {
    try {
      const searchRegex = new RegExp(query, 'i');
      return await CatalogItem.find({
        isActive: true,
        $or: [
          { name: searchRegex },
          { description: searchRegex },
          { category: searchRegex },
          { keywords: searchRegex },
        ],
      });
    } catch (error) {
      logger.error('Error in searchItems:', error);
      throw error;
    }
  }

  async getItemsByKeywords(keywords: string[]): Promise<ICatalogItem[]> {
    try {
      const searchRegexes = keywords.map((kw) => new RegExp(kw, 'i'));
      return await CatalogItem.find({
        isActive: true,
        $or: [
          { name: { $in: searchRegexes } },
          { keywords: { $in: keywords } },
        ],
      });
    } catch (error) {
      logger.error('Error in getItemsByKeywords:', error);
      throw error;
    }
  }

  async createItem(itemData: Partial<ICatalogItem>): Promise<ICatalogItem> {
    try {
      const item = await CatalogItem.create(itemData);
      logger.info(`Created catalog item: ${item.name}`);
      return item;
    } catch (error) {
      logger.error('Error in createItem:', error);
      throw error;
    }
  }

  async updateItem(itemId: string, updates: Partial<ICatalogItem>): Promise<ICatalogItem | null> {
    try {
      return await CatalogItem.findByIdAndUpdate(itemId, updates, { new: true });
    } catch (error) {
      logger.error('Error in updateItem:', error);
      throw error;
    }
  }

  async deleteItem(itemId: string): Promise<void> {
    try {
      await CatalogItem.findByIdAndUpdate(itemId, { isActive: false });
      logger.info(`Deactivated catalog item: ${itemId}`);
    } catch (error) {
      logger.error('Error in deleteItem:', error);
      throw error;
    }
  }

  async getItemsByCategory(category: string): Promise<ICatalogItem[]> {
    try {
      return await CatalogItem.find({ isActive: true, category }).sort({ name: 1 });
    } catch (error) {
      logger.error('Error in getItemsByCategory:', error);
      throw error;
    }
  }

  async getAllCategories(): Promise<string[]> {
    try {
      const categories = await CatalogItem.distinct('category', { isActive: true });
      return categories.filter((cat) => cat);
    } catch (error) {
      logger.error('Error in getAllCategories:', error);
      throw error;
    }
  }
}

export const catalogService = new CatalogService();
