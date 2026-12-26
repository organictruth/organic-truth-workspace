import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { shopperMessage } from '@/errors/shopperMessage';
import { getStorefrontClient } from '@/storefront/client';
import type { BarcodeLookup } from '@/storefront/types';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, radii, spacing } from '@/theme/tokens';

const BARCODE_TYPES = [
  'ean13',
  'ean8',
  'upc_a',
  'upc_e',
  'code128',
  'code39',
  'qr',
] as const;

export default function BarcodeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [lookup, setLookup] = useState<BarcodeLookup | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [looking, setLooking] = useState(false);

  async function resolveCode(code: string) {
    Keyboard.dismiss();
    setError(null);
    setLooking(true);
    try {
      const result = await getStorefrontClient().lookupBarcode(code);
      setLookup(result);
      if (result.status === 'available') {
        router.replace(`/product/${result.handle}`);
      }
    } catch (err: unknown) {
      setError(shopperMessage(err, 'Unable to look up that code'));
    } finally {
      setLooking(false);
    }
  }

  const lookupPanel = (
    <View style={styles.pad}>
      <Text variant="body" tone="muted">
        Point the camera at a product barcode, or enter the code.
      </Text>
      <ManualLookup
        value={manualCode}
        onChange={setManualCode}
        onSubmit={() => {
          void resolveCode(manualCode);
        }}
      />
      <LookupStatus
        looking={looking}
        error={error}
        lookup={lookup}
        onSearch={() => router.replace('/search')}
        onScanAgain={() => {
          setLookup(null);
          setScanned(false);
        }}
      />
    </View>
  );

  if (!permission) {
    return (
      <View style={[styles.safe, { backgroundColor: theme.background }]}>
        <Text variant="body" tone="muted" style={styles.pad}>
          Checking camera permission…
        </Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <KeyboardAvoidingView
        style={[styles.safe, { backgroundColor: theme.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        testID="barcode-screen"
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scroll}
        >
          <View style={styles.pad}>
            <Text variant="title">Scan a barcode</Text>
            <Text variant="body" tone="muted">
              Organic Truth uses the camera to scan product barcodes and open the matching
              piece.
            </Text>
            <Button
              label="Allow camera"
              onPress={() => {
                void requestPermission();
              }}
            />
            <ManualLookup
              value={manualCode}
              onChange={setManualCode}
              onSubmit={() => {
                void resolveCode(manualCode);
              }}
            />
            <LookupStatus
              looking={looking}
              error={error}
              lookup={lookup}
              onSearch={() => router.replace('/search')}
              onScanAgain={() => {
                setLookup(null);
                setScanned(false);
              }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.safe, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      testID="barcode-screen"
    >
      {Platform.OS === 'web' ? (
        <View style={styles.pad}>
          <Text variant="body" tone="muted">
            Camera scanning is limited in the browser. Enter a barcode or SKU instead.
          </Text>
        </View>
      ) : (
        <CameraView
          style={styles.camera}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: [...BARCODE_TYPES] }}
          onBarcodeScanned={
            scanned
              ? undefined
              : ({ data }) => {
                  setScanned(true);
                  void resolveCode(data);
                }
          }
        />
      )}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scroll}
      >
        {lookupPanel}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function LookupStatus({
  looking,
  error,
  lookup,
  onSearch,
  onScanAgain,
}: {
  looking: boolean;
  error: string | null;
  lookup: BarcodeLookup | null;
  onSearch: () => void;
  onScanAgain: () => void;
}) {
  return (
    <View style={styles.block}>
      {looking ? (
        <Text variant="bodySmall" tone="muted">
          Looking up that code…
        </Text>
      ) : null}
      {error ? (
        <Text variant="bodySmall" tone="muted">
          {error}
        </Text>
      ) : null}
      {lookup?.status === 'missing' ? (
        <View style={styles.block} testID="barcode-not-found">
          <Text variant="body">No product found for this code.</Text>
          <Button label="Search by text" onPress={onSearch} />
          <Button label="Scan again" variant="secondary" onPress={onScanAgain} />
        </View>
      ) : null}
      {lookup?.status === 'web-only' ? (
        <View style={styles.block}>
          <Text variant="title">{lookup.title}</Text>
          <Text variant="body" tone="muted">
            Available on organictruth.shop
          </Text>
          <Button
            label="View on organictruth.shop"
            onPress={() => {
              void Linking.openURL(lookup.storeUrl);
            }}
          />
          <Button label="Scan again" variant="secondary" onPress={onScanAgain} />
        </View>
      ) : null}
    </View>
  );
}

function ManualLookup({
  value,
  onChange,
  onSubmit,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.block}>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder="Enter barcode or SKU"
        placeholderTextColor={theme.textMuted}
        accessibilityLabel="Enter barcode or SKU"
        testID="barcode-manual"
        autoCapitalize="none"
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        style={[styles.input, { color: theme.text, backgroundColor: theme.surface }]}
      />
      <Button
        label="Look up code"
        variant="secondary"
        testID="barcode-lookup"
        onPress={onSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  camera: { height: 280 },
  pad: { padding: spacing.lg, gap: spacing.md },
  scroll: { flexGrow: 1, paddingBottom: spacing.xl },
  block: { gap: spacing.sm },
  input: {
    minHeight: 48,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    fontFamily: fonts.body,
  },
});
