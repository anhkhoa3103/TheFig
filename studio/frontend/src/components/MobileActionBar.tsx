import { AnimatePresence, m } from "motion/react";
import { theme } from "~/clients/active";
import { easingToArray } from "~/lib/theme";
import { useScrolledPast } from "~/lib/hooks";
import { telUrl, zaloUrl } from "~/lib/contact";
import { ChatIcon, PhoneIcon, PinIcon } from "./Icons";
import { usePage } from "./PageContext";

/** Thanh liên hệ nhanh ghim đáy màn hình trên mobile; ẩn khi còn ở Hero. */
export function MobileActionBar() {
  const { cafe, ui } = usePage();
  const visible = useScrolledPast(0.75);

  const item =
    "flex flex-1 flex-col items-center justify-center gap-1 py-2.5 text-xs font-medium text-primary transition-colors duration-[var(--m-ui)] hover:bg-primary-soft";

  return (
    <AnimatePresence>
      {visible && (
        <m.nav
          aria-label={ui.mobileBar.label}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: easingToArray(theme.motion.easing) }}
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-background/[0.92] pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
        >
          <ul className="flex">
            <li className="flex flex-1">
              <a href={cafe.mapsUrl} target="_blank" rel="noopener noreferrer" className={item}>
                <PinIcon size={20} />
                {ui.mobileBar.directions}
              </a>
            </li>
            <li className="flex flex-1 border-l border-line">
              <a href={telUrl(cafe.phone)} className={item}>
                <PhoneIcon size={20} />
                {ui.mobileBar.call}
              </a>
            </li>
            {cafe.zalo && (
              <li className="flex flex-1 border-l border-line">
                <a href={zaloUrl(cafe.zalo)} target="_blank" rel="noopener noreferrer" className={item}>
                  <ChatIcon size={20} />
                  {ui.mobileBar.zalo}
                </a>
              </li>
            )}
          </ul>
        </m.nav>
      )}
    </AnimatePresence>
  );
}
