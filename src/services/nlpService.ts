import OpenAI from 'openai';
import { config } from '../config';
import { catalogService } from './catalogService';
import { ICatalogItem } from '../database/models/CatalogItem';
import { logger } from '../utils/logger';

export interface ParsedIntent {
  intent: 'browse_catalog' | 'create_order' | 'check_status' | 'unknown';
  items?: Array<{
    name: string;
    quantity: number;
    catalogItem?: ICatalogItem;
  }>;
  deliveryDate?: string;
  deliveryLocation?: string;
  notes?: string;
}

export class NLPService {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: config.openai.apiKey,
    });
  }

  async parseCustomerMessage(message: string): Promise<ParsedIntent> {
    try {
      // First, try keyword matching
      const keywordResult = await this.keywordMatching(message);

      if (keywordResult.items && keywordResult.items.length > 0) {
        logger.info('Successfully matched items using keywords');
        return keywordResult;
      }

      // Fallback to AI understanding
      logger.info('Falling back to AI for message understanding');
      return await this.aiUnderstanding(message);
    } catch (error) {
      logger.error('Error in parseCustomerMessage:', error);
      return { intent: 'unknown' };
    }
  }

  private async keywordMatching(message: string): Promise<ParsedIntent> {
    const messageLower = message.toLowerCase();
    const result: ParsedIntent = { intent: 'unknown' };

    // Check for status check intent
    if (
      messageLower.includes('status') ||
      messageLower.includes('my order') ||
      messageLower.includes('track')
    ) {
      result.intent = 'check_status';
      return result;
    }

    // Check for catalog browsing intent
    if (
      messageLower.includes('catalog') ||
      messageLower.includes('show me') ||
      messageLower.includes('what do you have')
    ) {
      result.intent = 'browse_catalog';
      return result;
    }

    // Try to extract items
    const catalogItems = await catalogService.getAllActiveItems();
    const foundItems: ParsedIntent['items'] = [];

    for (const item of catalogItems) {
      const itemNameLower = item.name.toLowerCase();
      const keywords = item.keywords.map((k) => k.toLowerCase());

      // Check if item name or keywords appear in message
      if (
        messageLower.includes(itemNameLower) ||
        keywords.some((kw) => messageLower.includes(kw))
      ) {
        // Try to extract quantity
        const quantityMatch = this.extractQuantity(message, item.name);
        foundItems.push({
          name: item.name,
          quantity: quantityMatch || 1,
          catalogItem: item,
        });
      }
    }

    if (foundItems.length > 0) {
      result.intent = 'create_order';
      result.items = foundItems;
    }

    return result;
  }

  private extractQuantity(message: string, itemName: string): number | null {
    // Look for patterns like "5 apples", "5x apples", "apples x 5"
    const patterns = [
      new RegExp(`(\\d+)\\s*x?\\s*${itemName}`, 'i'),
      new RegExp(`${itemName}\\s*x?\\s*(\\d+)`, 'i'),
    ];

    for (const pattern of patterns) {
      const match = message.match(pattern);
      if (match && match[1]) {
        return parseInt(match[1], 10);
      }
    }

    return null;
  }

  private async aiUnderstanding(message: string): Promise<ParsedIntent> {
    try {
      const catalogItems = await catalogService.getAllActiveItems();
      const catalogSummary = catalogItems
        .map((item) => `${item.name} ($${item.price})`)
        .join(', ');

      const prompt = `You are an order assistant. Parse the customer's message and extract:
1. Intent (browse_catalog, create_order, check_status, or unknown)
2. If creating order: items with quantities, delivery date, delivery location, and any special notes

Available catalog items: ${catalogSummary}

Customer message: "${message}"

Respond in JSON format:
{
  "intent": "create_order|browse_catalog|check_status|unknown",
  "items": [{"name": "item name", "quantity": 1}],
  "deliveryDate": "optional delivery date as mentioned",
  "deliveryLocation": "optional location",
  "notes": "any special requests"
}`;

      const response = await this.openai.chat.completions.create({
        model: config.openai.model,
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.3,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        return { intent: 'unknown' };
      }

      const parsed = JSON.parse(content) as ParsedIntent;

      // Match parsed items to actual catalog items
      if (parsed.items) {
        for (const item of parsed.items) {
          const catalogItem = catalogItems.find(
            (ci) => ci.name.toLowerCase() === item.name.toLowerCase()
          );
          if (catalogItem) {
            item.catalogItem = catalogItem;
          }
        }
      }

      return parsed;
    } catch (error) {
      logger.error('Error in AI understanding:', error);
      return { intent: 'unknown' };
    }
  }
}

export const nlpService = new NLPService();
