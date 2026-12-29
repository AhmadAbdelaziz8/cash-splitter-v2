import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppText, Button, Stamp } from "@/components/ui";
import { LinkCard } from "@/features/share/components/LinkCard";

interface SuccessStateProps {
  shareableLink: string;
  onShare: () => void;
  onDone: () => void;
}

export function SuccessState({ shareableLink, onShare, onDone }: SuccessStateProps) {
  const { bottom } = useSafeAreaInsets();

  return (
    <View className="w-full max-w-[400px] flex-1 self-center">
      <View className="flex-1 items-center justify-center">
        <Stamp />
        <AppText variant="title-lg" className="mt-6 text-center">
          Your link is ready
        </AppText>
        <AppText tone="muted" className="mt-2 text-center">
          Send it to everyone at the table. They tap what they had and see what they owe.
        </AppText>
        <View className="mt-8 w-full">
          <LinkCard link={shareableLink} />
        </View>
      </View>
      <View style={{ paddingBottom: bottom + 16 }} className="gap-3">
        <Button size="lg" icon="share-social-outline" elevated fullWidth onPress={onShare}>
          Share link
        </Button>
        <Button variant="secondary" size="lg" fullWidth onPress={onDone}>
          Done
        </Button>
      </View>
    </View>
  );
}
