import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet } from 'react-native';

import { CUSTOMER_ORDER_QUERY } from '@/account/documents';
import { customerAccountFetch } from '@/auth/customerAccountApi';
import { Text } from '@/components/Text';
import { shopperMessage } from '@/errors/shopperMessage';
import { formatPrice } from '@/money/formatPrice';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

type OrderDetail = {
  name: string;
  fulfillmentStatus: string;
  statusPageUrl: string;
  totalPrice: { amount: string; currencyCode: string };
  lineItems?: { nodes?: { id: string; title: string; quantity: number }[] | null } | null;
  fulfillments?: {
    nodes?:
      | {
          id: string;
          status?: string | null;
          trackingInformation?:
            | { company?: string | null; number?: string | null; url?: string | null }[]
            | null;
        }[]
      | null;
  } | null;
};

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      return;
    }
    void customerAccountFetch<{ order: OrderDetail | null }>(CUSTOMER_ORDER_QUERY, { id })
      .then((data) => setOrder(data.order))
      .catch((error: unknown) => {
        setNotice(shopperMessage(error, 'Unable to load order'));
      });
  }, [id]);

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.screen}
    >
      <Text variant="title">{order?.name ?? 'Order'}</Text>
      {notice ? (
        <Text variant="body" tone="muted">
          {notice}
        </Text>
      ) : null}
      {order ? (
        <>
          <Text variant="body">{order.fulfillmentStatus}</Text>
          <Text variant="body">
            {formatPrice(order.totalPrice.amount, order.totalPrice.currencyCode)}
          </Text>
          {(order.lineItems?.nodes ?? []).map((line) => (
            <Text key={line.id} variant="bodySmall">
              {line.title} · Qty {line.quantity}
            </Text>
          ))}
          {(order.fulfillments?.nodes ?? []).map((fulfillment) => (
            <Pressable
              key={fulfillment.id}
              accessibilityRole="link"
              accessibilityLabel="Track shipment"
              onPress={() => {
                const url = fulfillment.trackingInformation?.[0]?.url;
                if (url) {
                  void Linking.openURL(url);
                }
              }}
              style={styles.link}
            >
              <Text variant="bodySmall" tone="copper">
                {fulfillment.trackingInformation?.[0]?.number
                  ? `Track ${fulfillment.trackingInformation[0].company ?? 'shipment'} ${fulfillment.trackingInformation[0].number}`
                  : (fulfillment.status ?? 'Fulfillment pending')}
              </Text>
            </Pressable>
          ))}
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Order status page"
            onPress={() => {
              void Linking.openURL(order.statusPageUrl);
            }}
            style={styles.link}
          >
            <Text variant="bodySmall" tone="copper">
              Order status page
            </Text>
          </Pressable>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { padding: spacing.lg, gap: spacing.md },
  link: { minHeight: 44, justifyContent: 'center' },
});
