import Image from "next/image";

export function Logo() {
  return (
    <Image
      src="/icon.png"
      alt="SRUPUTT"
      width={42}
      height={42}
      priority
      className="brand-mark"
    />
  );
}
