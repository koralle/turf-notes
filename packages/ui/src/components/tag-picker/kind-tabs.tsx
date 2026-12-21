import { tagKinds } from "@turf-notes/domain";
import type { TagKind } from "@turf-notes/domain";
import { useState } from "react";
import { ToggleButton } from "react-aria-components";
import { cx } from "styled-system/css";

import { kindLabels, tagDotOf } from "../../lib/tag-kind";
import { tagDotClass } from "../tag-chip/styles";
import type { TagPickerCoreProps } from "./core";
import { TagPickerCore } from "./core";
import { tabButton, tabRow } from "./styles";

/**
 * 試作（案3）。種類タブで一覧を絞り込み、そのまま作成時の種類にする。
 * 種類ミスを防ぐ代わりに、種類が曖昧なタグはタブを切り替える一手が要る。
 */
export const TagPickerKindTabsCore = (props: TagPickerCoreProps) => {
  const [tab, setTab] = useState<TagKind>(props.kind);

  const selectTab = (next: TagKind) => {
    setTab(next);
    props.onKindChange(next);
  };

  return (
    <div>
      <div className={tabRow}>
        {tagKinds.map((candidate) => (
          <ToggleButton
            className={tabButton}
            isSelected={tab === candidate}
            key={candidate}
            onPress={() => {
              selectTab(candidate);
            }}
          >
            <span className={cx(tagDotClass, tagDotOf[candidate])} />
            {kindLabels[candidate]}
          </ToggleButton>
        ))}
      </div>
      <TagPickerCore
        {...props}
        allTags={props.allTags.filter((tag) => tag.kind === tab)}
        kind={tab}
        onKindChange={selectTab}
      />
    </div>
  );
};
