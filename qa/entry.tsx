import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MembershipSavingsBanner } from '../MembershipSavingsBanner';

const SCENARIOS: Record<string, { type: 'delivery' | 'service'; originalPrice: number; membershipPrice: number }[]> = {
  'Cart-01': [{ type: 'delivery', originalPrice: 3.99, membershipPrice: 0 }, { type: 'service', originalPrice: 4.27, membershipPrice: 1.42 }],
  'Cart-23': [{ type: 'delivery', originalPrice: 4.99, membershipPrice: 4.99 }, { type: 'service', originalPrice: 8.76, membershipPrice: 2.92 }],
  'Cart-06': [{ type: 'delivery', originalPrice: 0, membershipPrice: 0 }, { type: 'service', originalPrice: 3.88, membershipPrice: 1.29 }],
  'Cart-16': [{ type: 'delivery', originalPrice: 5.99, membershipPrice: 0 }, { type: 'service', originalPrice: 12.4, membershipPrice: 4.13 }],
};
const out: { id: string; brand: string; status: string; scenario: string; html: string }[] = [];
for (const brand of ['doordash', 'instacart'] as const)
  for (const status of ['member', 'non-member'] as const)
    for (const scenario of Object.keys(SCENARIOS)) {
      const id = `${brand}|${status}|${scenario}`;
      const html = renderToStaticMarkup(
        React.createElement(MembershipSavingsBanner, { brand, membershipStatus: status, fees: SCENARIOS[scenario] }),
      );
      out.push({ id, brand, status, scenario, html });
    }
process.stdout.write(JSON.stringify(out));
