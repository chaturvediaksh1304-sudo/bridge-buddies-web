"use client";

import { useId, useState } from "react";

type Props = {
  label: string;
  options: string[];
  value: string[];
  onChange: (next: string[]) => void;
};

export default function TagPicker({ label, options, value, onChange }: Props) {
  const [custom, setCustom] = useState("");
  const inputId = useId();
  // Presets first, then any custom tags the user added.
  const all = [...options, ...value.filter((v) => !options.includes(v))];

  const toggle = (tag: string) =>
    onChange(value.includes(tag) ? value.filter((v) => v !== tag) : [...value, tag]);

  const add = () => {
    const tag = custom.trim().slice(0, 40);
    if (tag && !value.some((v) => v.toLowerCase() === tag.toLowerCase())) onChange([...value, tag]);
    setCustom("");
  };

  return (
    <fieldset className="space-y-3">
      <legend className="mb-3 text-sm font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {all.map((tag) => {
          const on = value.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(tag)}
              className={`rounded-xl px-3 py-1.5 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                on ? "bg-sky font-medium text-ink" : "bg-paper text-ink hover:bg-sky/40"
              }`}
            >
              {on && <span aria-hidden className="mr-1">✓</span>}
              {tag}
            </button>
          );
        })}
      </div>
      <div className="flex gap-2">
        <label htmlFor={inputId} className="sr-only">
          Add your own {label.toLowerCase()}
        </label>
        <input
          id={inputId}
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder="Add your own"
          className="min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 py-1.5 text-sm placeholder:text-muted focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        />
        <button
          type="button"
          onClick={add}
          disabled={!custom.trim()}
          className="rounded-xl bg-ink px-4 py-1.5 text-sm font-medium text-white transition disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
        >
          Add
        </button>
      </div>
    </fieldset>
  );
}
