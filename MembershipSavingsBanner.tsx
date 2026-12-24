import React from 'react';
import './doordash.css';
import './instacart.css';
import './MembershipSavingsBanner.css';

export type Brand = 'doordash' | 'instacart';
export type MembershipStatus = 'member' | 'non-member';

export interface FeeLine {
  type: 'delivery' | 'service';
  originalPrice: number;
  membershipPrice: number;
}

export interface MembershipSavingsBannerProps {
  brand: Brand;
  membershipStatus: MembershipStatus;
  fees: FeeLine[];
  ctaLabel?: string;
  onJoin?: () => void;
}

// Per-brand copy. The component has no other brand branches.
const BRAND_COPY: Record<Brand, { tag: string; cta: string }> = {
  doordash: {
    tag: 'DashPass+',
    cta: 'Try DashPass free',
  },
  instacart: {
    tag: 'Instacart+',
    cta: 'Join Instacart+',
  },
};

const FEE_LABELS: Record<FeeLine['type'], string> = {
  delivery: 'Delivery fee',
  service: 'Service fee',
};

// $0 is shown as "Free" for both brands (accessibility decision).
const formatPrice = (amount: number): string =>
  amount === 0 ? 'Free' : `$${amount.toFixed(2)}`;

export function MembershipSavingsBanner({
  brand,
  membershipStatus,
  fees,
  ctaLabel,
  onJoin,
}: MembershipSavingsBannerProps): JSX.Element {
  const copy = BRAND_COPY[brand];
  const isMember = membershipStatus === 'member';

  const savings = fees.reduce(
    (total, fee) => total + Math.max(fee.originalPrice - fee.membershipPrice, 0),
    0,
  );

  return (
    <section data-brand={brand} className="membership-savings-banner">
      <span className="membership-savings-banner__tag">{copy.tag}</span>
      <h3 className="membership-savings-banner__headline">
        {isMember
          ? `You saved ${formatPrice(savings)} with membership`
          : `Save ${formatPrice(savings)} with membership`}
      </h3>
      <p className="membership-savings-banner__body">
        Members get free delivery and lower service fees.
      </p>
      {fees.map((fee) => {
        const reduced = fee.membershipPrice < fee.originalPrice;
        const higher = fee.membershipPrice > fee.originalPrice;
        return (
          <div key={fee.type} className="membership-savings-banner__row">
            <span className="membership-savings-banner__label">{FEE_LABELS[fee.type]}</span>
            <span>
              {reduced ? (
                <>
                  <span className="membership-savings-banner__sr-only">Was </span>
                  <s className="membership-savings-banner__original">
                    {formatPrice(fee.originalPrice)}
                  </s>{' '}
                  <span className="membership-savings-banner__sr-only">now </span>
                  <span className="membership-savings-banner__new">
                    {formatPrice(fee.membershipPrice)}
                  </span>
                </>
              ) : higher ? (
                <>
                  <span className="membership-savings-banner__sr-only">Membership price </span>
                  {formatPrice(fee.membershipPrice)}
                  <span className="membership-savings-banner__sr-only">
                    , regular price {formatPrice(fee.originalPrice)}
                  </span>
                </>
              ) : (
                <>
                  <span className="membership-savings-banner__sr-only">
                    No change with membership:{' '}
                  </span>
                  {formatPrice(fee.originalPrice)}
                </>
              )}
            </span>
          </div>
        );
      })}
      {isMember ? (
        <p className="membership-savings-banner__note">{`${copy.tag} savings applied to this order.`}</p>
      ) : (
        <button type="button" className="membership-savings-banner__cta" onClick={onJoin}>
          {ctaLabel ?? copy.cta}
        </button>
      )}
    </section>
  );
}
