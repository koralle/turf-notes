import { useState, useTransition } from "react";

import { client } from "../../../../../rpc/client";

/** 書き出した JSON をファイルとして保存させる。 */
const saveJsonFile = (data: Awaited<ReturnType<typeof client.exportAll>>) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.download = `turf-notes-${new Date().toISOString().slice(0, 10)}.json`;
  anchor.href = url;
  anchor.click();
  URL.revokeObjectURL(url);
};

export const useExportData = () => {
  const [isExporting, startExport] = useTransition();
  const [exportFailed, setExportFailed] = useState(false);

  // サーバーの状態を変えないので mutation ではない。保留状態だけ React に任せる。
  const exportAll = () => {
    setExportFailed(false);
    startExport(async () => {
      try {
        saveJsonFile(await client.exportAll());
      } catch {
        setExportFailed(true);
      }
    });
  };

  return { exportAll, exportFailed, isExporting };
};
