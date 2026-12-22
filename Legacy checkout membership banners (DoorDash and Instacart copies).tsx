/**
 * Legacy checkout membership banners, copied unchanged from the DoorDash and
 * Instacart web checkouts. Each component renders its app's fee lines, its own
 * membership offer and the join call-to-action shown above Place Order.
 */
import React from 'react';

// Source: doordash-web/src/checkout/components/DashPassSavingsBanner.tsx
// Maintainer: Marcus Delgado

export interface DoorDashMembershipBannerProps {
    deliveryFee: { original: number; dashPass: number };
    serviceFee: { original: number; dashPass: number };
    isDashPassMember: boolean;
}

export function DoorDashMembershipBanner({
    deliveryFee,
    serviceFee,
    isDashPassMember,
}: DoorDashMembershipBannerProps): JSX.Element {
    const formatPrice = (amount: number): string =>
        amount === 0 ? '$0' : `$${amount.toFixed(2)}`;

    const rows = [
        { label: 'Delivery Fee', fee: deliveryFee },
        { label: 'Service Fee', fee: serviceFee },
    ];

    const savings = rows.reduce(
        (total, { fee }) => total + Math.max(fee.original - fee.dashPass, 0),
        0,
    );

    return (
        <div
            style={{
                backgroundColor: '#FFF4F1',
                border: '1px solid #FFD6CC',
                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.06)',
                borderRadius: 8,
                padding: 16,
            }}
        >
            <span
                style={{
                    color: '#FF3008',
                    backgroundColor: '#FFE5DE',
                    borderRadius: 4,
                    padding: '2px 6px',
                    fontSize: 12,
                    fontWeight: 700,
                }}
            >
                DashPass
            </span>
            <h3 style={{ color: '#191919', fontSize: 18, margin: '8px 0 4px' }}>
                {isDashPassMember
                    ? `You're saving ${formatPrice(savings)} with DashPass`
                    : `Save ${formatPrice(savings)} on this order with DashPass`}
            </h3>
            <p style={{ color: '#494949', fontSize: 14, margin: '0 0 12px' }}>
                $0 delivery fees and reduced service fees on eligible orders.
            </p>
            {rows.map(({ label, fee }) => (
                <div
                    key={label}
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        borderTop: '1px solid #F0E4E1',
                        padding: '8px 0',
                        fontSize: 14,
                    }}
                >
                    <span style={{ color: '#767676' }}>{label}</span>
                    <span style={{ color: '#2B2B2B', fontWeight: 600 }}>
                        {fee.dashPass < fee.original ? (
                            <s>
                                <span style={{ color: '#C4C4C4' }}>{formatPrice(fee.original)}</span>{' '}
                                <span>{formatPrice(fee.dashPass)}</span>
                            </s>
                        ) : (
                            formatPrice(fee.original)
                        )}
                    </span>
                </div>
            ))}
            {isDashPassMember ? (
                <p style={{ color: '#A3A3A3', fontSize: 12, margin: '12px 0 0' }}>
                    DashPass savings applied to this order.
                </p>
            ) : (
                <button
                    type="button"
                    style={{
                        backgroundColor: '#EB1700',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: 20,
                        width: '100%',
                        marginTop: 12,
                        padding: '10px 16px',
                        fontWeight: 700,
                    }}
                >
                    Try DashPass free
                </button>
            )}
        </div>
    );
}

// Source: instacart-web/src/checkout/membership/InstacartPlusUpsell.tsx
// Maintainer: Hana Takeda

export interface InstacartFeeLine {
    type: 'delivery_fee' | 'service_fee';
    originalPrice: number;
    membershipPrice: number;
}

export interface InstacartMembershipBannerProps {
    fees: InstacartFeeLine[];
    membershipStatus: 'member' | 'non-member';
}

export function InstacartMembershipBanner({
    fees,
    membershipStatus,
}: InstacartMembershipBannerProps): JSX.Element {
    const formatPrice = (amount: number): string =>
        amount === 0 ? '$0' : `$${amount.toFixed(2)}`;

    const feeLabels: Record<InstacartFeeLine['type'], string> = {
        delivery_fee: 'Delivery fee',
        service_fee: 'Service fee',
    };

    const savings = fees.reduce(
        (total, line) => total + Math.max(line.originalPrice - line.membershipPrice, 0),
        0,
    );
    const isMember = membershipStatus === 'member';

    return (
        <section
            style={{
                backgroundColor: '#FAF1E5',
                border: '1px solid #E8DCC8',
                borderRadius: 12,
                padding: 16,
            }}
        >
            <span style={{ color: '#FF7009', fontSize: 12, fontWeight: 700 }}>Instacart+</span>
            <h3 style={{ color: '#003D29', fontSize: 18, margin: '6px 0 4px' }}>
                {isMember
                    ? `You saved ${formatPrice(savings)} with membership`
                    : `Save ${formatPrice(savings)} with membership`}
            </h3>
            <p style={{ color: '#343538', fontSize: 14, margin: '0 0 12px' }}>
                Members get $0 delivery fees and lower service fees.
            </p>
            {fees.map((line) => (
                <div
                    key={line.type}
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: '6px 0',
                        fontSize: 14,
                    }}
                >
                    <span style={{ color: '#72767E' }}>{feeLabels[line.type]}</span>
                    <span style={{ color: '#0AAD0A', fontWeight: 600 }}>
                        {line.membershipPrice < line.originalPrice ? (
                            <s>
                                <span style={{ color: '#B5B8BD' }}>{formatPrice(line.originalPrice)}</span>{' '}
                                <span>{formatPrice(line.membershipPrice)}</span>
                            </s>
                        ) : (
                            formatPrice(line.originalPrice)
                        )}
                    </span>
                </div>
            ))}
            {isMember ? (
                <p style={{ color: '#2C890F', fontSize: 12, margin: '12px 0 0' }}>
                    Your Instacart+ benefits are applied.
                </p>
            ) : (
                <button
                    type="button"
                    style={{
                        backgroundColor: '#108910',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: 8,
                        width: '100%',
                        marginTop: 12,
                        padding: '10px 16px',
                        fontWeight: 600,
                    }}
                >
                    Join Instacart+
                </button>
            )}
        </section>
    );
}