import { StatusView } from "@/components/ui";

interface ShareErrorStateProps {
  onDone: () => void;
}

export function ShareErrorState({ onDone }: ShareErrorStateProps) {
  return (
    <StatusView
      tone="danger"
      icon="link-outline"
      title="No link yet"
      message="We couldn’t create the link. Go back and try again."
      actions={[
        { label: "Back to home", icon: "home-outline", variant: "secondary", onPress: onDone },
      ]}
    />
  );
}
