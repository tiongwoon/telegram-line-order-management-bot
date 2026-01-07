import { IDeal } from '../database/models/Deal';

export function formatDealForCustomer(deal: IDeal): string {
  let message = `Order #${deal._id}\n`;
  message += `Status: ${deal.status}\n\n`;
  message += `Items:\n`;

  deal.items.forEach((item) => {
    message += `- ${item.quantity}x ${item.name} @ $${item.agreedPrice}\n`;
  });

  message += `\nTotal: $${deal.totalAmount}\n`;

  if (deal.deliveryDate) {
    message += `Delivery: ${deal.deliveryDate}\n`;
  }

  if (deal.deliveryLocation) {
    message += `Location: ${deal.deliveryLocation}\n`;
  }

  if (deal.notes) {
    message += `\nNotes: ${deal.notes}\n`;
  }

  if (deal.supplierResponse) {
    message += `\nSupplier Response: ${deal.supplierResponse}\n`;
  }

  return message;
}

export function formatDealForSupplier(deal: IDeal): string {
  let message = `🔔 NEW ORDER #${deal._id}\n\n`;
  message += `Customer: ${deal.customerName || 'Anonymous'}\n\n`;
  message += `Items:\n`;

  deal.items.forEach((item) => {
    message += `• ${item.quantity}x ${item.name} @ $${item.agreedPrice}\n`;
  });

  message += `\n💰 Total: $${deal.totalAmount}\n`;

  if (deal.deliveryDate) {
    message += `📅 Delivery Date: ${deal.deliveryDate}\n`;
  }

  if (deal.deliveryLocation) {
    message += `📍 Location: ${deal.deliveryLocation}\n`;
  }

  if (deal.notes) {
    message += `\n📝 Special Requests:\n${deal.notes}\n`;
  }

  return message;
}

export function formatCatalogItem(item: any): string {
  let message = `${item.name}\n`;
  if (item.description) {
    message += `${item.description}\n`;
  }
  message += `Price: $${item.price}`;
  return message;
}
