import { cn } from "@/lib/utils";

export function ChipSelect({ options, value, onChange, label }: { options: readonly string[]; value: string[]; onChange: (v: string[]) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button
            key={o}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}
            className={cn(
              "min-h-11 rounded-full border px-4 text-sm font-medium transition-colors",
              on ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card text-foreground hover:bg-secondary",
            )}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}
