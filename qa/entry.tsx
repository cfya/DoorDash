import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as fs from 'fs';
import * as path from 'path';
import { MembershipSavingsBanner, FeeLine } from '../MembershipSavingsBanner';

// Every cart in the export, rendered once per brand. Each cart has one membership state.
type Cart = { cartId: string; status: 'member' | 'non-member'; fees: FeeLine[] };

const csvPath = path.resolve(__dirname, '../data/checkout_carts_export.csv');
const rows = fs.readFileSync(csvPath, 'utf8').trim().split('\n').slice(1);
const carts = new Map<string, Cart>();
for (const line of rows) {
  const [cartId, status, feeType, original, membership] = line.split(',');
  if (!carts.has(cartId)) carts.set(cartId, { cartId, status: status as Cart['status'], fees: [] });
  carts.get(cartId)!.fees.push({
    type: feeType === 'delivery_fee' ? 'delivery' : 'service',
    originalPrice: Number(original),
    membershipPrice: Number(membership),
  });
}

// Synthetic test cart, not from the export: a membership price above the original.
carts.set('TEST-HIGHER', {
  cartId: 'TEST-HIGHER',
  status: 'non-member',
  fees: [
    { type: 'delivery', originalPrice: 4.99, membershipPrice: 5.49 },
    { type: 'service', originalPrice: 3.0, membershipPrice: 2.0 },
  ],
});

const out: { id: string; brand: string; status: string; scenario: string; fees: FeeLine[]; html: string }[] = [];
for (const brand of ['doordash', 'instacart'] as const) {
  for (const cart of carts.values()) {
    const html = renderToStaticMarkup(
      React.createElement(MembershipSavingsBanner, { brand, membershipStatus: cart.status, fees: cart.fees }),
    );
    out.push({ id: `${brand}|${cart.status}|${cart.cartId}`, brand, status: cart.status, scenario: cart.cartId, fees: cart.fees, html });
  }
}
process.stdout.write(JSON.stringify(out));
