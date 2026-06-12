import { useState, useRef } from "react";
import { useDismiss } from "./useDismiss";
import { buildShareUrl } from "./share-urls";
import type { ArticleMeta, ShareChannel } from "./types";
import { IconShare, IconLinkedIn, IconX, IconFacebook, IconWhatsApp, IconEmail } from "./icons";

interface ShareButtonProps {
  article: ArticleMeta;
}

const channels: { key: ShareChannel; label: string; Icon: React.FC<{ size?: number }> }[] = [
  { key: "linkedin", label: "LinkedIn", Icon: IconLinkedIn },
  { key: "x", label: "X (Twitter)", Icon: IconX },
  { key: "facebook", label: "Facebook", Icon: IconFacebook },
  { key: "whatsapp", label: "WhatsApp", Icon: IconWhatsApp },
  { key: "email", label: "Email", Icon: IconEmail },
];

export function ShareButton({ article }: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useDismiss(menuRef, open, () => setOpen(false));

  const articleUrl = article.url ?? (typeof window !== "undefined" ? window.location.href : "");

  const handleShare = (channel: ShareChannel) => {
    const url = buildShareUrl(channel, articleUrl, article.title);
    if (channel === "email") {
      window.location.href = url;
    } else {
      window.open(url, "_blank", "noopener,noreferrer,width=600,height=400");
    }
    setOpen(false);
  };

  return (
    <div className="iw-dropdown" ref={menuRef}>
      <button
        type="button"
        className="iw-btn"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <IconShare size={18} />
        <span className="iw-btn__label">Share</span>
      </button>

      {open && (
        <div className="iw-menu" role="menu">
          {channels.map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              className="iw-menu__item"
              role="menuitem"
              onClick={() => handleShare(key)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
