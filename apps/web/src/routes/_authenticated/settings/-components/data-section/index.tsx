import { Button, ErrorBanner } from "@turf-notes/ui";
import { Database, Download } from "lucide-react";
import { css } from "styled-system/css";

import { errorSpacing, muted, section, sectionTitle } from "../../-lib/styles";
import { useExportData } from "./use-export-data";

export const DataSection = () => {
  const { exportAll, exportFailed, isExporting } = useExportData();

  return (
    <div className={section}>
      <h2 className={sectionTitle}>
        <Database aria-hidden="true" size={16} />
        データ
      </h2>
      <div
        className={css({
          alignItems: "center",
          display: "flex",
          flexWrap: "wrap",
          gap: "lg",
          mt: "lg",
        })}
      >
        <div className={css({ flex: 1, minWidth: 0 })}>
          <div className={css({ fontSize: "ui" })}>JSON エクスポート</div>
          <div className={muted}>
            メモ・タグ・参照をすべて1つのファイルに書き出します。
          </div>
        </div>
        <Button
          isDisabled={isExporting}
          onPress={exportAll}
          size="sm"
          variant="subtle"
        >
          <Download aria-hidden="true" size={13} />
          エクスポート
        </Button>
      </div>
      {exportFailed && (
        <ErrorBanner className={errorSpacing}>
          エクスポートに失敗しました
        </ErrorBanner>
      )}
    </div>
  );
};
