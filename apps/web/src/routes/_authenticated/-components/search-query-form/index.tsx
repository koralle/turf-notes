import { Button } from "@turf-notes/ui";
import type { SyntheticEvent } from "react";
import { useState } from "react";
import { css } from "styled-system/css";

import { SearchInput } from "../../../../features/search/search-input";

const searchBar = css({
  px: "page",
  pt: "lg",
});

const searchForm = css({
  alignItems: "center",
  display: "flex",
  gap: "md",
});

const submitButton = css({
  flexShrink: 0,
  h: "touchTarget",
  px: "lg",
});

export const SearchQueryForm = ({
  onSearch,
  q,
}: {
  onSearch: (q: string) => void;
  q: string;
}) => {
  const [value, setValue] = useState<string>(() => q);

  const submit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(value);
  };

  return (
    <div className={searchBar}>
      <form className={searchForm} onSubmit={submit}>
        <SearchInput onValueChange={setValue} query={value} variant="page" />
        <Button
          aria-label="検索を実行"
          className={submitButton}
          size="md"
          type="submit"
          variant="primary"
        >
          検索
        </Button>
      </form>
    </div>
  );
};
