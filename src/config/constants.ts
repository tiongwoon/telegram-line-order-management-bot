export const DealStatus = {
  DRAFT: 'draft',
  CUSTOMER_CONFIRMED: 'customer_confirmed',
  SENT_TO_SUPPLIERS: 'sent_to_suppliers',
  SUPPLIER_ACCEPTED: 'supplier_accepted',
  SUPPLIER_REJECTED: 'supplier_rejected',
  EXPIRED: 'expired',
  COMPLETED: 'completed',
} as const;

export type DealStatusType = (typeof DealStatus)[keyof typeof DealStatus];

export const ConversationState = {
  IDLE: 'idle',
  BROWSING_CATALOG: 'browsing_catalog',
  BUILDING_DEAL: 'building_deal',
  CONFIRMING_DEAL: 'confirming_deal',
  PROVIDING_DELIVERY_INFO: 'providing_delivery_info',
  PROVIDING_TIMELINE: 'providing_timeline',
  PROVIDING_NOTES: 'providing_notes',
} as const;

export type ConversationStateType = (typeof ConversationState)[keyof typeof ConversationState];

export const Commands = {
  START: '/start',
  HELP: '/help',
  CATALOG: '/catalog',
  NEW_DEAL: '/newdeal',
  MY_DEALS: '/mydeals',
  CANCEL: '/cancel',
} as const;

export const CallbackActions = {
  VIEW_CATALOG: 'view_catalog',
  ADD_ITEM: 'add_item',
  REMOVE_ITEM: 'remove_item',
  CONFIRM_DEAL: 'confirm_deal',
  CANCEL_DEAL: 'cancel_deal',
  VIEW_DEAL: 'view_deal',
} as const;

export const LineCallbackActions = {
  ACCEPT_DEAL: 'accept_deal',
  REJECT_DEAL: 'reject_deal',
} as const;

export const Messages = {
  WELCOME: 'Welcome! I can help you create orders. Start by telling me what you need, or use /catalog to browse available items.',
  HELP: 'Available commands:\n' +
    '/catalog - Browse catalog\n' +
    '/newdeal - Start a new order\n' +
    '/mydeals - View your orders\n' +
    '/cancel - Cancel current operation\n\n' +
    'You can also just tell me what you need!',
  CATALOG_EMPTY: 'No items available in catalog right now.',
  DEAL_CONFIRMED: 'Your order has been confirmed and sent to suppliers! You will be notified when they respond.',
  DEAL_ACCEPTED: 'Great news! Your order #{dealId} has been accepted by {supplier}.',
  DEAL_REJECTED: 'Your order #{dealId} was not accepted. Reason: {reason}',
  NO_DEALS: 'You have no orders yet.',
  OPERATION_CANCELLED: 'Operation cancelled.',
};
