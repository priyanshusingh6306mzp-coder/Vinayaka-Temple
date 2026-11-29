import { Phone } from "lucide-react";
import { templeTelHref } from "@/lib/phone";

export function StickyCallBar() {
  if (!templeTelHref) {
    return null;
  }

  return (
    <aside
      aria-label="Quick Actions"
      className="sm:hidden fixed bottom-0 left-0 right-0 z-30 bg-temple-ivory/95 border-t border-[#16130F]/10 px-3 py-2 flex items-center gap-2 shadow-lg backdrop-blur-lg"
    >
      <a
        href={templeTelHref}
        className="w-full h-11 flex items-center justify-center gap-2 rounded-lg bg-temple-kumkum text-white font-medium text-sm hover:bg-temple-kumkumHover active:scale-95 transition-all select-none shadow-md focus:outline-none focus:ring-2 focus:ring-stone-700"
      >
        <Phone className="w-4 h-4" />
        <span>Call Priest</span>
      </a>
    </aside>
  );
}
