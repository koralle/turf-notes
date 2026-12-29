import { Menu } from "@turf-notes/ui";
import { Pencil, Trash2 } from "lucide-react";

/** 編集と削除は「…」にまとめる。ヘッダーと見出し行で同じ組を共有する。 */
export const TagActions = ({
  onDeleteRequest,
  onEditRequest,
}: {
  onDeleteRequest: () => void;
  onEditRequest: () => void;
}) => (
  <Menu
    items={[
      {
        icon: <Pencil aria-hidden="true" size={15} />,
        id: "edit",
        label: "編集",
      },
      {
        danger: true,
        icon: <Trash2 aria-hidden="true" size={15} />,
        id: "delete",
        label: "削除",
      },
    ]}
    label="その他の操作"
    onAction={(id) => {
      if (id === "edit") {
        onEditRequest();
      }

      if (id === "delete") {
        onDeleteRequest();
      }
    }}
  />
);
