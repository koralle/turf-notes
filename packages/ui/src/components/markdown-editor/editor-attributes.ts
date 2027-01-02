import type { SetOptional } from "type-fest";

interface EditorAttributeMap {
  "aria-describedby": string;
  "aria-disabled": string;
  "aria-invalid": string;
  "aria-label": string;
  "aria-placeholder": string;
  "data-placeholder": string;
  id: string;
}

export type EditorAttributes = SetOptional<
  EditorAttributeMap,
  Exclude<keyof EditorAttributeMap, "aria-label">
>;

export const editorAttributesOf = ({
  ariaDescribedBy,
  ariaLabel,
  disabled,
  error,
  id,
  placeholder,
}: {
  ariaDescribedBy: string | undefined;
  ariaLabel: string;
  disabled: boolean;
  error: string | undefined;
  id: string | undefined;
  placeholder: string | undefined;
}): EditorAttributes => {
  const attributes: EditorAttributes = { "aria-label": ariaLabel };

  if (ariaDescribedBy !== undefined) {
    attributes["aria-describedby"] = ariaDescribedBy;
  }

  if (disabled) {
    attributes["aria-disabled"] = "true";
  }

  if (error !== undefined) {
    attributes["aria-invalid"] = "true";
  }

  if (id !== undefined) {
    attributes.id = id;
  }

  if (placeholder !== undefined && placeholder !== "") {
    attributes["aria-placeholder"] = placeholder;
    attributes["data-placeholder"] = placeholder;
  }

  return attributes;
};
