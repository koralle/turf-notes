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
}) => {
  const attributes: Record<string, string> = {};

  attributes["aria-label"] = ariaLabel;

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
    attributes["id"] = id;
  }

  if (placeholder !== undefined && placeholder !== "") {
    attributes["aria-placeholder"] = placeholder;
    attributes["data-placeholder"] = placeholder;
  }

  return attributes;
};
