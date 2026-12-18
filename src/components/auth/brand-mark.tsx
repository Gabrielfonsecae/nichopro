import Link from "next/link";

export function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" aria-label="NichoPro, início" className="inline-flex w-fit items-baseline text-[26px] font-black tracking-tight">
      <span className={light ? "text-[#fff7ea]" : "text-[#170b24]"}>Nicho</span>
      <span className="text-[#ff7a1a]">Pro</span>
    </Link>
  );
}
