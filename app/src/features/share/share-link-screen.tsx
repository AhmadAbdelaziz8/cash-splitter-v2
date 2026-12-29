import { router } from "expo-router";
import { Alert, Share, StyleSheet, View } from "react-native";
import { AppText, Button, IconButton, MessageScreen, Panel, Screen, Sticker } from "@/components/ui";
import { useReceipt } from "@/lib/receipt";
import { useColors } from "@/theme";

const MESSAGE = "Here’s our bill. Tap what’s yours to see what you owe:";

export function ShareLinkScreen() {
  const { shareLink, reset } = useReceipt();
  const colors = useColors();

  const startOver = () => {
    router.dismissTo("/");
    reset();
  };

  if (!shareLink) {
    return (
      <MessageScreen
        icon="receipt"
        title="There’s no link yet"
        message="Add at least one item, then get the link."
        primary={{ label: "Go to the start", onPress: startOver }}
      />
    );
  }

  const share = async () => {
    try {
      await Share.share({ message: `${MESSAGE} ${shareLink}`, title: "Split the bill" });
    } catch {
      Alert.alert("Couldn’t share the link", "Try again.");
    }
  };

  return (
    <Screen
      footer={
        <Panel>
          <Button variant="onPanel" icon="share" onPress={share}>
            Share the link
          </Button>
          <Button variant="linkOnPanel" onPress={startOver}>
            Split another bill
          </Button>
        </Panel>
      }
    >
      <View style={styles.header}>
        <IconButton icon="back" accessibilityLabel="Go back to the items" onPress={() => router.back()} />
      </View>
      <View style={styles.content}>
        <Sticker icon="check" tone="me" />
        <AppText variant="display" accessibilityRole="header" style={styles.title}>
          {"The link\nis ready"}
        </AppText>
        <AppText style={styles.text}>Drop it in the group chat. Everyone tags what’s theirs.</AppText>
        <View style={[styles.bubble, { backgroundColor: colors.surface }]}>
          <AppText>{MESSAGE}</AppText>
          <AppText variant="link" color="accent" numberOfLines={1} ellipsizeMode="tail" selectable>
            {shareLink.replace("https://", "")}
          </AppText>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { height: 44, marginLeft: -9 },
  content: { flex: 1, justifyContent: "center", paddingBottom: 16 },
  title: { marginTop: 24 },
  text: { marginTop: 10, maxWidth: 330 },
  bubble: {
    alignSelf: "flex-end",
    maxWidth: 320,
    marginTop: 28,
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 6,
    borderRadius: 22,
    borderBottomRightRadius: 5,
  },
});
