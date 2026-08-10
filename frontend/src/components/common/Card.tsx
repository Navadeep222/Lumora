import type { HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  elevated?: boolean;
};

export default function Card({
  children,
  className = "",
  elevated = false,
  ...props
}: CardProps) {
  const classes = [
    "rounded-3xl border border-white/10 bg-white/[0.055] backdrop-blur-xl",
    elevated
      ? "shadow-[0_24px_80px_rgba(15,23,42,0.14)] dark:shadow-[0_24px_80px_rgba(0,0,0,0.28)]"
      : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}
