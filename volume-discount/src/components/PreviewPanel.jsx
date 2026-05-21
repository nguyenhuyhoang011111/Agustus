import React from 'react';
import { DataTable, Text } from '@shopify/polaris';

const DISCOUNT_TYPE_LABELS = {
  none: 'None',
  percent: '%discount',
  each: '$/each',
};

function PreviewPanel({ title, description, options }) {
  const rows = options.map((opt) => {
    const discountLabel = DISCOUNT_TYPE_LABELS[opt.discountType] || 'None';
    let amountDisplay = '';
    if (opt.discountType === 'percent' && opt.amount) {
      amountDisplay = `${opt.amount} %`;
    } else if (opt.discountType === 'each' && opt.amount) {
      amountDisplay = `$ ${opt.amount}`;
    }

    return [opt.title || '—', discountLabel, opt.quantity || '—', amountDisplay];
  });

  return (
    <div>
      <Text variant="headingMd" as="h3" alignment="center">
        Preview
      </Text>
      <div style={{ height: '12px' }} />
      <p className="preview-title">{title || 'Untitled'}</p>
      <p className="preview-description">{description || ''}</p>
      <DataTable
        columnContentTypes={['text', 'text', 'numeric', 'text']}
        headings={['Title', 'Discount Type', 'Quantity', 'Amount']}
        rows={rows}
        hoverable
      />
    </div>
  );
}

export default PreviewPanel;
