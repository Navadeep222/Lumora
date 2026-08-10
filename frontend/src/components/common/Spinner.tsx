type SpinnerProps = {
  className?: string;
  label?: string;
};

export default function Spinner({
  className = "",
  label = "Loading",
}: SpinnerProps) {
  return (
    <span
      aria-label={label}
      role="status"
      className={[
        "inline-block h-5 w-5 animate-spin rounded-full border-2 border-current border-r-transparent",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}
