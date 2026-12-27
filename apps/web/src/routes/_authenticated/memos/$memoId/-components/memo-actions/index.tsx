import { useNavigate } from "@tanstack/react-router";
import { Menu, MenuItem } from "@turf-notes/ui";
import { Pencil, Trash2 } from "lucide-react";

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
      label="その他の操作"
      onAction={(id) => {
        if (id === "edit") {
          void navigate({ params: { memoId }, to: "/memos/$memoId/edit" });
        }

        if (id === "delete") {
          onDeleteRequest();
        }
      }}
    >
      <MenuItem id="edit" textValue="編集">
        <Pencil aria-hidden="true" size={15} />
        編集
      </MenuItem>
      <MenuItem danger id="delete" textValue="削除">
        <Trash2 aria-hidden="true" size={15} />
        削除
      </MenuItem>
    </Menu>
  );
};
