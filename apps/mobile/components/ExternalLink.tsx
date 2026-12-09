import { Link } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Platform } from "react-native";
import type React from "react";
import type { ExternalPathString } from "expo-router";

export function ExternalLink(
  props: Omit<React.ComponentProps<typeof Link>, "href"> & {
    href: ExternalPathString;
  }
) {
  return (
    <Link
      target="_blank"
      {...props}
      href={props.href}
      onPress={(e) => {
        if (Platform.OS !== "web") {
          // Prevent the default behavior of linking to the default browser on native.
          e.preventDefault();
          // Open the link in an in-app browser.
          WebBrowser.openBrowserAsync(props.href);
        }
      }}
    />
  );
}
