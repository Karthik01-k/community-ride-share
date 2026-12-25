import { useLocation, useNavigate } from "react-router-dom";
import { Zap } from "lucide-react";

interface BrandLogoProps {
  size?: "sm" | "md";
  className?: string;
  showWordmark?: boolean;
}

export function BrandLogo({ size = "md", className = "", showWordmark = false }: BrandLogoProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (location.pathname === "/") {
      const el = document.getElementById("hero");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    navigate("/#hero");
  };

  const dim = size === "sm" ? "h-8 w-8 rounded-xl" : "h-10 w-10 rounded-2xl";
  const iconDim = size === "sm" ? "h-4 w-4" : "h-5 w-5";

  return (
    <a
      href="/#hero"
      onClick={handleClick}
      aria-label="RideBuddy — home"
      className={`inline-flex items-center gap-2.5 shrink-0 rounded-xl hover:opacity-90 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--primary))] ${className}`}
    >
      <div className={`${dim} bg-[hsl(var(--primary))] text-white flex items-center justify-center shadow-sm`}>
        <Zap className={iconDim} strokeWidth={2.5} />
      </div>
      {showWordmark && (
        <span className="font-display text-base text-foreground leading-none hidden sm:inline">
          RideBuddy
        </span>
      )}
    </a>
  );
}
