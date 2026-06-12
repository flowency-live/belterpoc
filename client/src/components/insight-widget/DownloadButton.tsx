import { useLocation } from "wouter";
import { IconDownload } from "./icons";
import { useSession } from "./useSession";
import { setRegistrationSource } from "@/pages/RegisterPage";
import type { ArticleMeta } from "./types";

interface DownloadButtonProps {
  article: ArticleMeta;
}

export function DownloadButton({ article }: DownloadButtonProps) {
  const { user, loading } = useSession();
  const [, navigate] = useLocation();

  const handleClick = () => {
    if (loading) return;

    if (user) {
      // User is authenticated - trigger download
      // In a real implementation, this would call an API to generate/serve the PDF
      alert(`Download would start for: ${article.title}\n\nUser: ${user.email}`);
    } else {
      // User not authenticated - store source and navigate to registration
      setRegistrationSource({
        url: window.location.pathname,
        articleSlug: article.slug,
        articleTitle: article.title,
        action: "download",
      });
      navigate("/register");
    }
  };

  return (
    <button
      type="button"
      className="iw-btn iw-btn--primary"
      onClick={handleClick}
      disabled={loading}
    >
      <IconDownload size={18} />
      <span className="iw-btn__label">Download</span>
    </button>
  );
}
