import { connectDatabase, disconnectDatabase } from '../connection';
import { catalogService } from '../../services/catalogService';
import { logger } from '../../utils/logger';

const sampleCatalogItems = [
  {
    name: 'Fresh Apples',
    description: 'Crisp and sweet red apples',
    category: 'Fruits',
    price: 5.99,
    keywords: ['apple', 'fruit', 'fresh'],
    isActive: true,
  },
  {
    name: 'Organic Bananas',
    description: 'Organic yellow bananas',
    category: 'Fruits',
    price: 3.99,
    keywords: ['banana', 'fruit', 'organic'],
    isActive: true,
  },
  {
    name: 'Tomatoes',
    description: 'Ripe red tomatoes',
    category: 'Vegetables',
    price: 4.49,
    keywords: ['tomato', 'vegetable', 'fresh'],
    isActive: true,
  },
  {
    name: 'Carrots',
    description: 'Fresh orange carrots',
    category: 'Vegetables',
    price: 2.99,
    keywords: ['carrot', 'vegetable', 'fresh'],
    isActive: true,
  },
  {
    name: 'Whole Wheat Bread',
    description: 'Freshly baked whole wheat bread',
    category: 'Bakery',
    price: 4.99,
    keywords: ['bread', 'wheat', 'bakery'],
    isActive: true,
  },
  {
    name: 'Milk',
    description: 'Fresh whole milk (1 gallon)',
    category: 'Dairy',
    price: 6.99,
    keywords: ['milk', 'dairy', 'fresh'],
    isActive: true,
  },
  {
    name: 'Eggs',
    description: 'Free-range eggs (12 pack)',
    category: 'Dairy',
    price: 5.49,
    keywords: ['eggs', 'dairy', 'protein'],
    isActive: true,
  },
  {
    name: 'Rice',
    description: 'Premium long grain rice (5 lbs)',
    category: 'Grains',
    price: 8.99,
    keywords: ['rice', 'grain', 'staple'],
    isActive: true,
  },
];

async function seed() {
  try {
    logger.info('Starting database seed...');

    await connectDatabase();

    for (const item of sampleCatalogItems) {
      try {
        await catalogService.createItem(item);
        logger.info(`Created catalog item: ${item.name}`);
      } catch (error) {
        logger.error(`Failed to create item ${item.name}:`, error);
      }
    }

    logger.info('Database seed completed successfully');

    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    logger.error('Error during seed:', error);
    process.exit(1);
  }
}

seed();
