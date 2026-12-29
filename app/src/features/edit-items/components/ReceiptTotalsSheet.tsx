import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  AppText,
  Button,
  DashedDivider,
  Money,
  Perforation,
  StatusChip,
} from "@/components/ui";
import { cx } from "@/lib/utils/cx";
import { describeService, describeTax, formatMoney } from "@/lib/utils/money";
import { useShadow } from "@/theme";
import { TotalRow } from "@/features/edit-items/components/TotalRow";

interface ReceiptTotalsSheetProps {
  itemsSubtotal: number;
  tax: string | null;
  serviceCharge: number | null;
  originalReceiptTotal: number | null;
  grandTotal: number;
  onEditTax: () => void;
  onEditService: () => void;
  onGetLink: () => void;
  canGetLink: boolean;
}

/** The tear-off ticket at the bottom of the edit screen: breakdown, Total and the share CTA. */
export function ReceiptTotalsSheet({
  itemsSubtotal,
  tax,
  serviceCharge,
  originalReceiptTotal,
  grandTotal,
  onEditTax,
  onEditService,
  onGetLink,
  canGetLink,
}: ReceiptTotalsSheetProps) {
  const shadow = useShadow("sheet");
  const { bottom } = useSafeAreaInsets();
  const taxLine = describeTax(tax, itemsSubtotal);
  const serviceLine = describeService(serviceCharge);
  // Compare in whole cents so float noise never raises the warning chip.
  const totalMismatch =
    originalReceiptTotal !== null &&
    formatMoney(grandTotal) !== formatMoney(originalReceiptTotal);

  return (
    <View
      style={[shadow, { paddingBottom: bottom + 12 }]}
      className={cx(
        "rounded-t-xl bg-surface-raised px-6 pt-5",
        // No shadow in dark mode: a hairline edge separates the sheet instead.
        !shadow && "border-t border-border",
      )}
    >
      <Perforation />
      <TotalRow label="Subtotal" value={itemsSubtotal} />
      <TotalRow
        label={taxLine.label}
        value={taxLine.amount}
        edit={{ onPress: onEditTax, accessibilityLabel: "Edit tax" }}
      />
      <TotalRow
        label={serviceLine.label}
        value={serviceLine.amount}
        edit={{
          onPress: onEditService,
          accessibilityLabel: "Edit service charge",
        }}
      />
      {totalMismatch && (
        <StatusChip tone="warning" icon="alert" className="mt-2">
          {`Receipt total ${formatMoney(originalReceiptTotal)}`}
        </StatusChip>
      )}
      <DashedDivider className="my-3" />
      <View className="flex-row items-center justify-between">
        <AppText variant="title">Total</AppText>
        <Money value={grandTotal} size="lg" tone="money" />
      </View>
      <Button
        size="lg"
        icon="link"
        elevated
        fullWidth
        disabled={!canGetLink}
        className="mt-4"
        onPress={onGetLink}
      >
        Get link
      </Button>
    </View>
  );
}
