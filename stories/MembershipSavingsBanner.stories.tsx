import preview from '../.storybook/preview';
import { MembershipSavingsBanner } from '../MembershipSavingsBanner';

// Cart-01 from Checkout_Carts_Export_40_carts__80_fee_lines.csv (member).
const CART_01_FEES = [
  { type: 'delivery' as const, originalPrice: 3.99, membershipPrice: 0 },
  { type: 'service' as const, originalPrice: 4.27, membershipPrice: 1.42 },
];

// Cart-03 from the same export (non-member).
const CART_03_FEES = [
  { type: 'delivery' as const, originalPrice: 5.99, membershipPrice: 0 },
  { type: 'service' as const, originalPrice: 6.83, membershipPrice: 2.28 },
];

const meta = preview.meta({
  component: MembershipSavingsBanner,
});

export const DoorDashMember = meta.story({
  args: { brand: 'doordash', membershipStatus: 'member', fees: CART_01_FEES },
});

export const DoorDashNonMember = meta.story({
  args: { brand: 'doordash', membershipStatus: 'non-member', fees: CART_03_FEES },
});

export const InstacartMember = meta.story({
  args: { brand: 'instacart', membershipStatus: 'member', fees: CART_01_FEES },
});

export const InstacartNonMember = meta.story({
  args: { brand: 'instacart', membershipStatus: 'non-member', fees: CART_03_FEES },
});

// Cart-23 from the export (member): delivery is unchanged at $4.99, service is reduced.
const CART_23_FEES = [
  { type: 'delivery' as const, originalPrice: 4.99, membershipPrice: 4.99 },
  { type: 'service' as const, originalPrice: 8.76, membershipPrice: 2.92 },
];

export const DoorDashUnchangedFee = meta.story({
  args: { brand: 'doordash', membershipStatus: 'member', fees: CART_23_FEES },
});
