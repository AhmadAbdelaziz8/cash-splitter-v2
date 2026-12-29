import { StyleSheet, View } from "react-native";
import { AppText } from "./AppText";
import { Button } from "./Button";
import type { IconName } from "./Icon";
import { IconButton } from "./IconButton";
import { Panel } from "./Panel";
import { Screen } from "./Screen";
import { Sticker } from "./Sticker";

interface Action {
  label: string;
  onPress: () => void;
  icon?: IconName;
}

interface MessageScreenProps {
  icon: IconName;
  title: string;
  message: string;
  primary: Action;
  secondary?: Action;
  onBack?: () => void;
}

/** A sticker, what happened, and what to do next: errors and the camera permission. */
export function MessageScreen({ icon, title, message, primary, secondary, onBack }: MessageScreenProps) {
  return (
    <Screen
      footer={
        <Panel>
          <Button variant="onPanel" icon={primary.icon} onPress={primary.onPress}>
            {primary.label}
          </Button>
          {secondary && (
            <Button variant="linkOnPanel" onPress={secondary.onPress}>
              {secondary.label}
            </Button>
          )}
        </Panel>
      }
    >
      <View style={styles.header}>
        {onBack && <IconButton icon="back" accessibilityLabel="Go back" onPress={onBack} />}
      </View>
      <View style={styles.message}>
        <Sticker icon={icon} />
        <AppText variant="title" accessibilityRole="header" style={styles.title}>
          {title}
        </AppText>
        <AppText style={styles.text}>{message}</AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { height: 44, marginLeft: -9 },
  message: { flex: 1, justifyContent: "center", paddingBottom: 24 },
  title: { marginTop: 28 },
  text: { marginTop: 8, maxWidth: 330 },
});
