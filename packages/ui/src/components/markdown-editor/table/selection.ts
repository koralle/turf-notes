const TABLE_CELL_TYPES = new Set(["tableCell", "tableHeader"]);

interface SelectionNodeLike {
  readonly type: Readonly<{ name: string }>;
}

interface SelectionDepthLike {
  readonly depth: number;
  readonly node: (depth: number) => SelectionNodeLike;
  readonly before: (depth: number) => number;
}

export interface SelectionPosEditor {
  readonly state: Readonly<{
    readonly doc: Readonly<{
      readonly resolve: (pos: number) => Readonly<{
        readonly nodeAfter: Readonly<{ isTextblock: boolean }> | null;
        readonly nodeBefore: Readonly<{ isTextblock: boolean }> | null;
        readonly parent: Readonly<{ inlineContent: boolean }>;
      }>;
    }>;
  }>;
}

export interface TableCellEditor {
  readonly state: Readonly<{
    readonly selection: Readonly<{ readonly $from: SelectionDepthLike }>;
  }>;
  readonly view: Readonly<{
    readonly nodeDOM: (pos: number) => object | null;
  }>;
}

export const resolveSelectionPos = (
  editor: SelectionPosEditor,
  pos: number
): number => {
  const $pos = editor.state.doc.resolve(pos);

  if ($pos.parent.inlineContent) {
    return pos;
  }

  if ($pos.nodeAfter?.isTextblock === true) {
    return pos + 1;
  }

  if (pos > 0 && $pos.nodeBefore?.isTextblock === true) {
    return pos - 1;
  }

  return pos;
};

export const cellOfSelection = (
  editor: TableCellEditor
): HTMLElement | null => {
  const { $from } = editor.state.selection;

  for (let { depth } = $from; depth > 0; depth -= 1) {
    const node = $from.node(depth);

    if (!TABLE_CELL_TYPES.has(node.type.name)) {
      continue;
    }

    const dom = editor.view.nodeDOM($from.before(depth));

    return dom instanceof HTMLElement ? dom : null;
  }

  return null;
};
