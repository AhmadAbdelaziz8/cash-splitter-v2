import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, FlatList, View } from "react-native";
import { Card, EmptyState, LoadingState, RowDivider } from "@/components/ui";
import { EditItemsHeader } from "@/features/edit-items/components/EditItemsHeader";
import { ItemEditModal } from "@/features/edit-items/components/ItemEditModal";
import { ItemRow } from "@/features/edit-items/components/ItemRow";
import { ProcessingErrorView } from "@/features/edit-items/components/ProcessingErrorView";
import { ReceiptTotalsSheet } from "@/features/edit-items/components/ReceiptTotalsSheet";
import { ServiceEditModal } from "@/features/edit-items/components/ServiceEditModal";
import { TaxEditModal } from "@/features/edit-items/components/TaxEditModal";
import { useReceipt, type ReceiptItem } from "@/lib/receipt";

export function EditItemsScreen() {
  const {
    items,
    itemsSubtotal,
    addItem,
    updateItem,
    deleteItem,
    generateShareableLink,
    receiptTotal,
    receiptTax,
    serviceChargeValue,
    originalReceiptTotal,
    updateReceiptTax,
    updateServiceChargeValue,
    imageBase64,
    isProcessing: contextIsProcessing,
    processingError,
    processingErrorType,
    processReceiptImage,
    setProcessingError,
    resetState,
  } = useReceipt();

  const [itemModalVisible, setItemModalVisible] = useState(false);
  const [taxModalVisible, setTaxModalVisible] = useState(false);
  const [serviceModalVisible, setServiceModalVisible] = useState(false);
  const [currentItemForEdit, setCurrentItemForEdit] =
    useState<ReceiptItem | null>(null);
  const [initialLoadAttempted, setInitialLoadAttempted] = useState(false);
  const [isProcessingLocally, setIsProcessingLocally] = useState(true);

  useEffect(() => {
    const processImageOnMount = async () => {
      if (imageBase64 && !initialLoadAttempted) {
        setIsProcessingLocally(true);
        setInitialLoadAttempted(true);
        try {
          await processReceiptImage(imageBase64);
        } catch {
          // Shown through processingError from the receipt context.
        } finally {
          setIsProcessingLocally(false);
        }
      } else if (!imageBase64) {
        setIsProcessingLocally(false);
      }
    };
    processImageOnMount();
  }, [imageBase64, initialLoadAttempted, processReceiptImage]);

  const openItemModalToAdd = () => {
    setCurrentItemForEdit(null);
    setItemModalVisible(true);
  };

  const openItemModalToEdit = (item: ReceiptItem) => {
    setCurrentItemForEdit(item);
    setItemModalVisible(true);
  };

  const handleSaveItem = (
    itemData: { name: string; price: number; quantity: number },
    id?: string,
  ) => {
    if (id) {
      updateItem(id, itemData);
    } else {
      addItem(itemData);
    }
  };

  const handleDeleteItem = (id: string) => {
    Alert.alert("Remove item?", "It will be taken off the bill.", [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", onPress: () => deleteItem(id), style: "destructive" },
    ]);
  };

  const handleGetLink = () => {
    generateShareableLink();
    router.push("/share-link");
  };

  const handleRetryProcess = () => {
    setProcessingError(null);
    if (imageBase64) {
      setInitialLoadAttempted(false);
      setIsProcessingLocally(true);
      processReceiptImage(imageBase64)
        .catch(() => {
          // Shown through processingError from the receipt context.
        })
        .finally(() => setIsProcessingLocally(false));
    } else {
      Alert.alert("No photo", "Take a photo of your receipt first.");
      router.replace("/camera");
    }
  };

  const handleRetakePhoto = () => {
    resetState();
    router.replace("/camera");
  };

  const handleAddManually = () => {
    setProcessingError(null);
    openItemModalToAdd();
  };

  const isLoading = contextIsProcessing || isProcessingLocally;

  if (isLoading && !processingError) {
    return (
      <View className="flex-1 justify-center">
        <LoadingState title="Reading receipt…" message="A few seconds." />
      </View>
    );
  }

  if (processingError) {
    return (
      <ProcessingErrorView
        errorType={processingErrorType || undefined}
        onRetry={handleRetryProcess}
        onAddManually={handleAddManually}
        onRetakePhoto={handleRetakePhoto}
      />
    );
  }

  return (
    <View className="w-full max-w-[560px] flex-1 self-center">
      <EditItemsHeader itemCount={items.length} onAdd={openItemModalToAdd} />

      <View className="flex-1 px-5 pb-6">
        <Card flush className="shrink">
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <ItemRow
                item={item}
                onEdit={openItemModalToEdit}
                onDelete={handleDeleteItem}
              />
            )}
            ItemSeparatorComponent={RowDivider}
            ListEmptyComponent={
              <EmptyState
                title="No items yet"
                message="Add one by hand."
                actionLabel="Add item"
                onAction={openItemModalToAdd}
              />
            }
            showsVerticalScrollIndicator={false}
          />
        </Card>
      </View>

      <ReceiptTotalsSheet
        itemsSubtotal={itemsSubtotal}
        tax={receiptTax}
        serviceCharge={serviceChargeValue}
        originalReceiptTotal={originalReceiptTotal}
        grandTotal={receiptTotal}
        onEditTax={() => setTaxModalVisible(true)}
        onEditService={() => setServiceModalVisible(true)}
        onGetLink={handleGetLink}
        canGetLink={items.length > 0}
      />

      <ItemEditModal
        isVisible={itemModalVisible}
        onClose={() => setItemModalVisible(false)}
        onSave={handleSaveItem}
        item={currentItemForEdit}
      />
      <TaxEditModal
        isVisible={taxModalVisible}
        currentTax={receiptTax}
        onClose={() => setTaxModalVisible(false)}
        onSave={updateReceiptTax}
      />
      <ServiceEditModal
        isVisible={serviceModalVisible}
        currentService={serviceChargeValue}
        onClose={() => setServiceModalVisible(false)}
        onSave={updateServiceChargeValue}
      />
    </View>
  );
}
