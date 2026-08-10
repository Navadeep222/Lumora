import Spinner from "./Spinner";

type LoaderProps = {
  label?: string;
};

export default function Loader({ label = "Preparing Lumora" }: LoaderProps) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center gap-4 text-zinc-600 dark:text-zinc-300">
      <Spinner className="h-7 w-7 text-violet-500" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
