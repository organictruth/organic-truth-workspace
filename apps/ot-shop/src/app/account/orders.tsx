import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { CUSTOMER_ORDERS_QUERY } from '@/account/documents';
import { customerAccountFetch } from '@/auth/customerAccountApi';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { shopperMessage } from '@/errors/shopperMessage';
import { formatPrice } from '@/money/formatPrice';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

type OrderCard = {
  id: string;
  name: string;
  processedAt: string;
  fulfillmentStatus: string;
  totalPrice: { amount: string; currencyCode: string };
};

export default function OrdersScreen() {
  const theme = useTheme();
  const router = useRouter();
  const [orders, setOrders] = useState<OrderCard[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    void customerAccountFetch<{
      customer: { orders?: { nodes?: OrderCard[] | null } | null };
    }>(CUSTOMER_ORDERS_QUERY)
      .then((data) => {
        setOrders(data.customer.orders?.nodes ?? []);
        setNotice(null);
      })
      .catch((error: unknown) => {
        setNotice(shopperMessage(error, 'Unable to load orders'));
      });
  }, [reloadKey]);

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.screen}
      testID="orders-screen"
    >
      <Text variant="title">Orders</Text>
      {notice ? (
        <View>
          <Text variant="body" tone="muted">
            {notice}
          </Text>
          <Button label="Retry" onPress={() => setReloadKey((value) => value + 1)} />
        </View>
      ) : null}
      {orders.length === 0 && !notice ? (
        <Text variant="body" tone="muted">
          No orders yet.
        </Text>
      ) : null}
      {orders.map((order) => (
        <Pressable
          key={order.id}
          accessibilityRole="button"
          accessibilityLabel={`Order ${order.name}`}
          onPress={() =>
            router.push({
              pathname: '/account/order/[id]',
              params: { id: order.id },
            })
          }
          style={styles.row}
        >
          <Text variant="body">{order.name}</Text>
          <Text variant="bodySmall" tone="muted">
            {order.fulfillmentStatus} ·{' '}
            {formatPrice(order.totalPrice.amount, order.totalPrice.currencyCode)}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { padding: spacing.lg, gap: spacing.md },
  row: { minHeight: 48, justifyContent: 'center', gap: spacing.xs },
});
