import React from "react";
import { Text as RNText, TextProps as RNTextProps, StyleSheet, TextStyle } from "react-native";
import { colors, typography } from "../theme";

export interface TypographyProps extends RNTextProps {
  variant?: "h1" | "h2" | "subtitle" | "body" | "caption" | "button";
  color?: string;
  align?: "auto" | "left" | "right" | "center" | "justify";
  bold?: boolean;
}

export const Typography: React.FC<TypographyProps> = ({
  variant = "body",
  color = colors.textPrimary,
  align = "left",
  bold = false,
  style,
  children,
  ...props
}) => {
  const getVariantStyle = (): TextStyle => {
    switch (variant) {
      case "h1":
        return typography.h1;
      case "h2":
        return typography.h2;
      case "subtitle":
        return typography.subtitle;
      case "caption":
        return typography.caption;
      case "button":
        return typography.button;
      case "body":
      default:
        return typography.body;
    }
  };

  return (
    <RNText
      style={[
        getVariantStyle(),
        { color, textAlign: align },
        bold && styles.bold,
        style,
      ]}
      {...props}
    >
      {children}
    </RNText>
  );
};

const styles = StyleSheet.create({
  bold: {
    fontWeight: "700",
  },
});
