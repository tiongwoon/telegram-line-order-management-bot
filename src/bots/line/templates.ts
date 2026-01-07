import { FlexBubble, FlexMessage } from '@line/bot-sdk';
import { IDeal } from '../../database/models/Deal';

export function createDealFlexMessage(deal: IDeal): FlexMessage {
  const itemsText = deal.items
    .map((item) => `${item.quantity}x ${item.name} @ $${item.agreedPrice}`)
    .join('\n');

  const bubble: FlexBubble = {
    type: 'bubble',
    header: {
      type: 'box',
      layout: 'vertical',
      contents: [
        {
          type: 'text',
          text: `NEW ORDER #${deal._id}`,
          weight: 'bold',
          size: 'xl',
          color: '#ffffff',
        },
      ],
      backgroundColor: '#0088cc',
    },
    body: {
      type: 'box',
      layout: 'vertical',
      contents: [
        {
          type: 'text',
          text: `Customer: ${deal.customerName || 'Anonymous'}`,
          weight: 'bold',
          margin: 'md',
        },
        {
          type: 'separator',
          margin: 'md',
        },
        {
          type: 'text',
          text: 'Items:',
          weight: 'bold',
          margin: 'md',
        },
        {
          type: 'text',
          text: itemsText,
          wrap: true,
          margin: 'sm',
        },
        {
          type: 'separator',
          margin: 'md',
        },
        {
          type: 'box',
          layout: 'baseline',
          contents: [
            {
              type: 'text',
              text: 'Total:',
              weight: 'bold',
              flex: 0,
            },
            {
              type: 'text',
              text: `$${deal.totalAmount}`,
              weight: 'bold',
              size: 'xl',
              color: '#0088cc',
              align: 'end',
            },
          ],
          margin: 'md',
        },
      ],
    },
    footer: {
      type: 'box',
      layout: 'vertical',
      contents: [],
    },
  };

  // Add delivery info if available
  if (deal.deliveryDate || deal.deliveryLocation || deal.notes) {
    const additionalInfo: any[] = [
      {
        type: 'separator',
        margin: 'md',
      },
    ];

    if (deal.deliveryDate) {
      additionalInfo.push({
        type: 'box',
        layout: 'baseline',
        contents: [
          {
            type: 'text',
            text: 'Delivery Date:',
            flex: 0,
            weight: 'bold',
          },
          {
            type: 'text',
            text: deal.deliveryDate,
            align: 'end',
            wrap: true,
          },
        ],
        margin: 'sm',
      });
    }

    if (deal.deliveryLocation) {
      additionalInfo.push({
        type: 'box',
        layout: 'baseline',
        contents: [
          {
            type: 'text',
            text: 'Location:',
            flex: 0,
            weight: 'bold',
          },
          {
            type: 'text',
            text: deal.deliveryLocation,
            align: 'end',
            wrap: true,
          },
        ],
        margin: 'sm',
      });
    }

    if (deal.notes) {
      additionalInfo.push({
        type: 'text',
        text: 'Special Requests:',
        weight: 'bold',
        margin: 'md',
      });
      additionalInfo.push({
        type: 'text',
        text: deal.notes,
        wrap: true,
        margin: 'sm',
      });
    }

    bubble.body?.contents.push(...additionalInfo);
  }

  // Add action buttons
  if (bubble.footer) {
    bubble.footer.contents = [
      {
        type: 'button',
        action: {
          type: 'postback',
          label: 'Accept Order',
          data: `accept_deal:${deal._id}`,
          displayText: 'Accepting order...',
        },
        style: 'primary',
        color: '#00b900',
      },
      {
        type: 'button',
        action: {
          type: 'postback',
          label: 'Reject Order',
          data: `reject_deal:${deal._id}`,
          displayText: 'Rejecting order...',
        },
        style: 'secondary',
        color: '#ff4444',
      },
    ];
  }

  return {
    type: 'flex',
    altText: `New Order #${deal._id} - $${deal.totalAmount}`,
    contents: bubble,
  };
}

export function createReminderFlexMessage(deal: IDeal): FlexMessage {
  const bubble: FlexBubble = {
    type: 'bubble',
    header: {
      type: 'box',
      layout: 'vertical',
      contents: [
        {
          type: 'text',
          text: 'REMINDER',
          weight: 'bold',
          size: 'xl',
          color: '#ffffff',
        },
      ],
      backgroundColor: '#ff9500',
    },
    body: {
      type: 'box',
      layout: 'vertical',
      contents: [
        {
          type: 'text',
          text: `Order #${deal._id} is still waiting for response!`,
          wrap: true,
          weight: 'bold',
        },
        {
          type: 'text',
          text: `Total: $${deal.totalAmount}`,
          margin: 'md',
        },
      ],
    },
    footer: {
      type: 'box',
      layout: 'vertical',
      contents: [
        {
          type: 'button',
          action: {
            type: 'postback',
            label: 'Accept Order',
            data: `accept_deal:${deal._id}`,
            displayText: 'Accepting order...',
          },
          style: 'primary',
          color: '#00b900',
        },
        {
          type: 'button',
          action: {
            type: 'postback',
            label: 'Reject Order',
            data: `reject_deal:${deal._id}`,
            displayText: 'Rejecting order...',
          },
          style: 'secondary',
          color: '#ff4444',
        },
      ],
    },
  };

  return {
    type: 'flex',
    altText: `Reminder: Order #${deal._id} needs response`,
    contents: bubble,
  };
}
