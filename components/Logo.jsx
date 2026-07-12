import Link from "next/link";
import LogoArt from "@/components/LogoArt";

export function LotusIcon({ className = "w-6 h-6" }) {
  return (
    <svg viewBox="0 0 48 32" fill="none" className={className} aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2" strokeLinejoin="round" fill="none">
        <path d="M24 30C24 30 16 24 16 15C16 8 24 2 24 2C24 2 32 8 32 15C32 24 24 30 24 30Z" />
        <path d="M24 30C24 30 12 28 8 20C5.5 15 7 8 7 8C7 8 15 10 19 16" />
        <path d="M24 30C24 30 36 28 40 20C42.5 15 41 8 41 8C41 8 33 10 29 16" />
        <path d="M24 30C24 30 4 29 2 18C2 18 10 17 16 22" />
        <path d="M24 30C24 30 44 29 46 18C46 18 38 17 32 22" />
      </g>
    </svg>
  );
}

// Logo oficial (vetor exato do PDF). Texto muda de cor por variante; dourado é fixo.
export default function Logo({ variant = "red", size = "md" }) {
  const color = variant === "white" ? "text-white" : "text-brand-red";
  const height = size === "lg" ? "h-24 md:h-28" : "h-14 md:h-[68px]";

  return (
    <Link href="/" className="inline-flex select-none" aria-label="Facilita Makes & Acessórios — Início">
      <LogoArt className={`${height} w-auto ${color}`} />
    </Link>
  );
}
