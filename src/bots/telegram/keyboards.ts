import TelegramBot from 'node-telegram-bot-api';
import { ICatalogItem } from '../../database/models/CatalogItem';
import { CallbackActions } from '../../config/constants';

export function createCatalogKeyboard(items: ICatalogItem[]): TelegramBot.InlineKeyboardMarkup {
  const buttons: TelegramBot.InlineKeyboardButton[][] = [];

  items.forEach((item) => {
    buttons.push([
      {
        text: `${item.name} - $${item.price}`,
        callback_data: `${CallbackActions.ADD_ITEM}:${item._id}`,
      },
    ]);
  });

  return {
    inline_keyboard: buttons,
  };
}

export function createCatalogCategoryKeyboard(
  categories: string[]
): TelegramBot.InlineKeyboardMarkup {
  const buttons: TelegramBot.InlineKeyboardButton[][] = categories.map((category) => [
    {
      text: category,
      callback_data: `category:${category}`,
    },
  ]);

  buttons.push([
    {
      text: 'View All Items',
      callback_data: CallbackActions.VIEW_CATALOG,
    },
  ]);

  return {
    inline_keyboard: buttons,
  };
}

export function createItemQuantityKeyboard(itemId: string): TelegramBot.InlineKeyboardMarkup {
  const quantities = [1, 2, 3, 5, 10];
  const buttons: TelegramBot.InlineKeyboardButton[][] = [
    quantities.map((qty) => ({
      text: qty.toString(),
      callback_data: `qty:${itemId}:${qty}`,
    })),
    [
      {
        text: 'Custom Amount',
        callback_data: `qty:${itemId}:custom`,
      },
    ],
  ];

  return {
    inline_keyboard: buttons,
  };
}

export function createDealConfirmationKeyboard(dealId: string): TelegramBot.InlineKeyboardMarkup {
  return {
    inline_keyboard: [
      [
        {
          text: 'Confirm Order',
          callback_data: `${CallbackActions.CONFIRM_DEAL}:${dealId}`,
        },
        {
          text: 'Cancel',
          callback_data: `${CallbackActions.CANCEL_DEAL}:${dealId}`,
        },
      ],
    ],
  };
}

export function createMainMenuKeyboard(): TelegramBot.ReplyKeyboardMarkup {
  return {
    keyboard: [
      [{ text: '/catalog' }, { text: '/newdeal' }],
      [{ text: '/mydeals' }, { text: '/help' }],
    ],
    resize_keyboard: true,
    one_time_keyboard: false,
  };
}
