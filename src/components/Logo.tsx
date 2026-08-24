import { Link } from "react-router-dom";

interface LogoProps {
  variant?: "light" | "dark";
  className?: string;
}

export default function Logo({ variant = "dark", className = "" }: LogoProps) {
  const textColor = variant === "light" ? "text-white" : "text-navy-950";
  const subColor = variant === "light" ? "text-brand-200" : "text-brand-700";
  return (
    <Link
      to="/"
      aria-label="Fidelity Motors Limited — home"
      className={`flex items-center gap-2.5 ${className}`}
    >
      <span
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-700 font-display font-bold text-white shadow-sm"
        aria-hidden="true"
      >
        FM
      </span>
      <span className="flex flex-col leading-tight">
        <span className={`font-display font-semibold text-base sm:text-lg ${textColor}`}>
          Fidelity Motors
        </span>
        <span className={`text-[10px] font-medium uppercase tracking-[0.18em] ${subColor}`}>
          Limited · Uyo
        </span>
      </span>
    </Link>
  );
}
