import { useState } from "react";
import { Image, type ImageProps, type ImageSourcePropType } from "react-native";

export function BadgeImage({
  uri,
  fallback,
  ...props
}: Omit<ImageProps, "source"> & {
  uri?: string;
  fallback: ImageSourcePropType;
}) {
  const [failedUri, setFailedUri] = useState<string>();
  return (
    <Image
      {...props}
      source={uri && failedUri !== uri ? { uri } : fallback}
      onError={() => setFailedUri(uri)}
    />
  );
}
