import { router } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { AppText, Button, Icon, IconButton, Panel, Screen } from "@/components/ui";
import { useReceipt, type ReceiptItem } from "@/lib/receipt";
import { formatAmount, formatMoney, taxAmount } from "@/lib/utils/money";
import { useColors } from "@/theme";
import { AmountSheet } from "./amount-sheet";
import { ItemSheet } from "./item-sheet";

type OpenSheet = { kind: "item"; item: ReceiptItem | null } | { kind: "tax" } | { kind: "service" };

export function ItemsScreen() {
  const receipt = useReceipt();
  const colors = useColors();
  const [sheet, setSheet] = useState<OpenSheet | null>(null);
  const { items, subtotal, tax, service, total } = receipt;
  const close = () => setSheet(null);
  const addItem = () => setSheet({ kind: "item", item: null });

  const getLink = () => {
    receipt.createShareLink();
    router.push("/share-link");
  };

  return (
    <Screen
      footer={
        <Panel>
          <View style={styles.footer}>
            <View style={styles.total}>
              <AppText variant="amount" color="onPanel" numberOfLines={1} adjustsFontSizeToFit>
                {formatMoney(total)}
              </AppText>
              <AppText variant="small" color="onPanelMuted">
                {items.length === 0 ? "No items yet" : describeTotal(total, receipt.printedTotal)}
              </AppText>
            </View>
            <Button variant="onPanel" disabled={items.length === 0} onPress={getLink}>
              Get the link
            </Button>
          </View>
        </Panel>
      }
    >
      <View style={styles.header}>
        <IconButton icon="back" accessibilityLabel="Go back" onPress={() => router.back()} />
        {items.length > 0 && (
          <Button variant="link" icon="plus" onPress={addItem}>
            Add an item
          </Button>
        )}
      </View>
      <AppText variant="title" accessibilityRole="header">
        Check the items
      </AppText>
      <AppText style={styles.intro}>
        {items.length === 0
          ? "Nothing here yet. Start with the first one."
          : `${items.length} ${items.length === 1 ? "item" : "items"}. Tap one to fix it.`}
      </AppText>

      {items.length === 0 && (
        <View style={styles.empty}>
          <Button icon="plus" onPress={addItem}>
            Add an item
          </Button>
        </View>
      )}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        style={[styles.card, { backgroundColor: colors.surface }]}
        contentContainerStyle={styles.cardContent}
        renderItem={({ item }) => (
          <Row
            label={item.name}
            note={item.quantity > 1 ? `${item.quantity} × ${formatAmount(item.price)}` : undefined}
            amount={item.price * item.quantity}
            onPress={() => setSheet({ kind: "item", item })}
          />
        )}
        ListFooterComponent={
          <View style={[styles.extras, items.length > 0 && { borderTopWidth: 2, borderColor: colors.line }]}>
            <Row
              quiet
              label={tax ? `Tax, ${tax}` : "Tax"}
              amount={taxAmount(tax, subtotal)}
              onPress={() => setSheet({ kind: "tax" })}
            />
            <Row
              quiet
              label="Service, split equally"
              amount={service ?? 0}
              onPress={() => setSheet({ kind: "service" })}
            />
          </View>
        }
      />

      {sheet?.kind === "item" && (
        <ItemSheet
          item={sheet.item}
          onClose={close}
          onSave={(values) =>
            sheet.item ? receipt.updateItem(sheet.item.id, values) : receipt.addItem(values)
          }
          onRemove={receipt.deleteItem}
        />
      )}
      {sheet?.kind === "tax" && (
        <AmountSheet
          title="Fix the tax"
          label="Tax rate, %"
          hint="Leave it empty for no tax."
          initial={tax ? tax.replace("%", "") : ""}
          max={100}
          onClose={close}
          onSave={(rate) => receipt.setTax(rate === null ? null : `${rate}%`)}
        />
      )}
      {sheet?.kind === "service" && (
        <AmountSheet
          title="Fix the service charge"
          label="Amount"
          hint="Tips and delivery count too. Everyone splits it equally."
          initial={service ? formatAmount(service) : ""}
          onClose={close}
          onSave={receipt.setService}
        />
      )}
    </Screen>
  );
}

function describeTotal(total: number, printed: number | null): string {
  if (printed === null) return "Tax and service included";
  // Compare in whole cents, so float noise never raises a warning.
  const cents = Math.round(total * 100) - Math.round(printed * 100);
  if (cents === 0) return "Matches the receipt";
  return `${formatMoney(Math.abs(cents) / 100)} ${cents > 0 ? "over" : "under"} the receipt`;
}

interface RowProps {
  label: string;
  note?: string;
  amount: number;
  onPress: () => void;
  /** Tax and service: lighter than the items. */
  quiet?: boolean;
}

function Row({ label, note, amount, onPress, quiet = false }: RowProps) {
  const colors = useColors();
  const color = quiet ? "textMuted" : "text";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${formatMoney(amount)}. Edit`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surfacePressed }]}
    >
      <View style={styles.rowText}>
        <AppText variant={quiet ? "small" : "item"} color={color}>
          {label}
        </AppText>
        {note && (
          <AppText variant="small" color="textMuted">
            {note}
          </AppText>
        )}
      </View>
      <AppText variant={quiet ? "small" : "item"} color={color}>
        {formatAmount(amount)}
      </AppText>
      <Icon name="pencil" size={16} color={colors.outline} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", marginHorizontal: -9 },
  intro: { marginTop: 2, marginBottom: 14 },
  card: { flexGrow: 0, flexShrink: 1, borderRadius: 22, marginBottom: 20 },
  empty: { marginBottom: 14 },
  cardContent: { paddingVertical: 8 },
  extras: { marginTop: 6, paddingTop: 6 },
  row: { minHeight: 50, paddingVertical: 8, paddingHorizontal: 20, flexDirection: "row", alignItems: "center", gap: 12 },
  rowText: { flex: 1 },
  footer: { flexDirection: "row", alignItems: "center", gap: 12 },
  total: { flex: 1 },
});
