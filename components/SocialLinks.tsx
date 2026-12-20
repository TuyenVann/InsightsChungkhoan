import type { socials as Socials } from "@/content/site";
import { TikTok, Facebook, Zalo, Github } from "./Icons";

// Icon mạng xã hội. Link chưa điền thì vẫn hiện icon nhưng không bấm được.
export default function SocialLinks({ socials, className = "" }: { socials: typeof Socials; className?: string }) {
  const list = [
    { href: socials.tiktok, label: "TikTok", Icon: TikTok },
    { href: socials.facebook, label: "Facebook", Icon: Facebook },
    { href: socials.zalo, label: "Zalo", Icon: Zalo },
    { href: socials.github, label: "GitHub", Icon: Github },
  ];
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
