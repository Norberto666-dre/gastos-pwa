import Image from "next/image";

interface LogoProps {
  size?: number;
  className?: string;
  priority?: boolean;
}

export function Logo({ size = 44, className, priority = false }: LogoProps) {
  return (
    <Image
      src="/logo-abaco.svg"
      alt=""
      width={size}
      height={size}
      className={className}
      unoptimized
      priority={priority}
      aria-hidden="true"
    />
  );
}
