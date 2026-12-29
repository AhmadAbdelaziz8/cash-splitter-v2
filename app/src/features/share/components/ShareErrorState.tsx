import { StatusView } from "@/components/ui";

interface ShareErrorStateProps {
  onDone: () => void;
}

export function ShareErrorState({ onDone }: ShareErrorStateProps) {
  return (
    <StatusView
      tone="danger"
      icon="link"
      title="No link"
      message="Something went wrong."
      actions={[
        { label: "Home", icon: "home", variant: "secondary", onPress: onDone },
      ]}
    />
  );
}
