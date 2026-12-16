import Image from "next/image";
import type { Midia } from "@/lib/tipos";

/** Imagem do CMS preenchendo o contêiner (que precisa ser `relative` e ter proporção definida). */
export function Imagem({
  midia,
  alt,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  prioridade = false,
  className = "object-cover",
}: {
  midia: Midia;
  alt?: string;
  sizes?: string;
  prioridade?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={midia.url}
      alt={alt ?? midia.alternativeText ?? ""}
      fill
      sizes={sizes}
      preload={prioridade}
      className={className}
    />
  );
}
