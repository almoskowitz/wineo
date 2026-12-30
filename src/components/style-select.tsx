import { STYLES } from "@/core/styles";

const COLORS = ["red", "white", "rosé", "sparkling", "orange"] as const;

export function StyleSelect({ value, onChange, id, placeholder }: { value: string; onChange: (id: string) => void; id?: string; placeholder?: string }) {
  return (
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
      {placeholder && <option value="">{placeholder}</option>}
      {COLORS.map((c) => (
        <optgroup key={c} label={c[0]!.toUpperCase() + c.slice(1)}>
          {STYLES.filter((s) => s.color === c).map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </optgroup>
      ))}
    </select>
  );
}
