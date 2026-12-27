import { createContext, use } from "react";
import type { TransitionFunction } from "react";

/* v8 ignore next -- @preserve provider の外では検索を開かない（単体の Story 用） */
const noopOpen = (): void => undefined;
export const OpenSearchContext = createContext<TransitionFunction>(noopOpen);

export const useOpenSearch = () => use(OpenSearchContext);
