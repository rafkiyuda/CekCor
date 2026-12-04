import Image from "next/image";

type Props = { className?: string; priority?: boolean };

/** Logo resmi CekCor (rumah + centang, "Cek" biru, "Cor" merah). */
export function Logo({ className = "h-8 w-auto", priority = false }: Props) {
  return (
    <Image
      src="/logo-cekcor.png"
      alt="CekCor"
      width={944}
      height={200}
      priority={priority}
      className={className}
    />
  );
}

/** Ikon saja (rumah + centang). */
export function LogoMark({ className = "size-8" }: { className?: string }) {
  return <Image src="/logo-mark.png" alt="" width={256} height={256} className={className} aria-hidden="true" />;
}
