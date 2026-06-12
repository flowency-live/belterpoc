import type { ArticleMeta } from "./types";
import { ShareButton } from "./ShareButton";
import { PrintButton } from "./PrintButton";
import { DownloadButton } from "./DownloadButton";

interface InsightActionBarProps {
  article: ArticleMeta;
}

export function InsightActionBar({ article }: InsightActionBarProps) {
  return (
    <div className="iw-bar">
      <ShareButton article={article} />
      <PrintButton />
      <DownloadButton article={article} />
    </div>
  );
}
