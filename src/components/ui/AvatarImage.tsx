import { Image } from "expo-image";
import { type ReactNode, useState } from "react";
import { StyleSheet } from "react-native";

interface AvatarImageProps {
  uri?: string;
  label?: string;
  fallback: ReactNode;
}

export function AvatarImage({ uri, label, fallback }: AvatarImageProps) {
  const source = uri?.trim();
  const [failedSource, setFailedSource] = useState<string>();

  if (!source || failedSource === source) return fallback;

  return (
    <Image
      key={source}
      source={source}
      style={StyleSheet.absoluteFill}
      contentFit="cover"
      accessibilityLabel={label}
      onError={() => setFailedSource(source)}
    />
  );
}
