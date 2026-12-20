import type { socials as Socials } from "@/content/site";
import { TikTok, Facebook, Zalo, Github } from "./Icons";

// Icon mạng xã hội. Link chưa điền thì vẫn hiện icon nhưng không bấm được.
type Key = keyof typeof Socials;

export default function SocialLinks({ socials, className = "", exclude = [] }: { socials: typeof Socials; className?: string; exclude?: Key[] }) {
  const list = (
    [
      { key: "tiktok", label: "TikTok", Icon: TikTok },
      { key: "facebook", label: "Facebook", Icon: Facebook },
      { key: "zalo", label: "Zalo", Icon: Zalo },
      { key: "github", label: "GitHub", Icon: Github },
    ] as const
  )
    .filter((s) => !exclude.includes(s.key))
    .map((s) => ({ ...s, href: socials[s.key] }));
  return (
    <div className={`flex items-center gap-5 text-ink ${className}`}>
      {list.map(({ href, label, Icon }) =>
        href ? (
          <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="hover:text-accent">
            <Icon />
          </a>
        ) : (
          <span key={label} aria-label={`${label} (cập nhật sau)`} title={`${label}: cập nhật sau`} className="opacity-80">
            <Icon />
          </span>
        )
      )}
    </div>
  );
}
