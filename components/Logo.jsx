import Link from "next/link";
import LogoArt from "@/components/LogoArt";

// Compat: antes havia um lótus genérico aqui; agora aponta para o símbolo oficial.
export { default as LotusIcon } from "@/components/BrandMark";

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
