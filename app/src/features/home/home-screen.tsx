import { router } from "expo-router";
import { Image, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppText, Button, Panel } from "@/components/ui";
import { useReceipt } from "@/lib/receipt";
import { pickReceiptPhoto } from "@/lib/utils/pick-photo";
import { useColors } from "@/theme";

export function HomeScreen() {
  const { reset, readReceipt } = useReceipt();
  const { top } = useSafeAreaInsets();
  const colors = useColors();

  const scan = () => {
    reset();
    router.push("/camera");
  };

  const choosePhoto = async () => {
    const photo = await pickReceiptPhoto();
    if (!photo) return;
    readReceipt(photo);
    router.push("/edit-items");
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: top + 20 }]} bounces={false}>
        <View style={styles.text}>
          <View style={styles.brand}>
            <Image source={require("../../../assets/images/logo.png")} style={styles.logo} accessible={false} />
            <AppText variant="link">Cash Splitter</AppText>
          </View>
          <AppText variant="display" accessibilityRole="header" style={styles.title}>
            {"Put your\nname on it"}
          </AppText>
          <AppText style={styles.intro}>Scan any receipt. Everyone tags what’s theirs.</AppText>
        </View>
        <Image
          source={require("../../../assets/images/home.png")}
          style={styles.picture}
          resizeMode="contain"
          accessibilityLabel="Milk, shampoo and toilet paper, tagged me and you"
        />
      </ScrollView>
      <Panel>
        <Button variant="onPanel" icon="camera" onPress={scan}>
          Scan a receipt
        </Button>
        <Button variant="linkOnPanel" onPress={choosePhoto}>
          Choose a photo
        </Button>
      </Panel>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, justifyContent: "space-between" },
  text: { width: "100%", maxWidth: 560, alignSelf: "center", paddingHorizontal: 24 },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { width: 40, height: 40 },
  title: { marginTop: 22 },
  intro: { marginTop: 12 },
  picture: { width: "100%", maxWidth: 430, aspectRatio: 390 / 262, alignSelf: "center", marginTop: 24 },
});
