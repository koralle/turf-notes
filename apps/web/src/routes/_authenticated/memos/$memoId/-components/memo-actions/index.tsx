import { useNavigate } from "@tanstack/react-router";
import { Menu } from "@turf-notes/ui";
import { Pencil, Trash2 } from "lucide-react";

import { memoEditState } from "../../../../../../features/memo/memo-back";

/** 編集と削除は「…」にまとめる。ヘッダーとカードで同じ組を共有する。 */
export const MemoActions = ({
  memoId,
  onDeleteRequest,
}: {
  memoId: string;
  onDeleteRequest: () => void;
}) => {
  const navigate = useNavigate();

  return (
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
          void navigate({
            params: { memoId },
            state: memoEditState,
            to: "/memos/$memoId/edit",
          });
        }

        if (id === "delete") {
          onDeleteRequest();
        }
      }}
    />
  );
};
