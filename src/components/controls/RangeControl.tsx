import type { CSSProperties } from "react";

interface RangeControlProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
}

export function RangeControl({
  label,
  value,
  min = 0,
  max = 100,
  onChange,
}: RangeControlProps) {
  const percentage = ((value - min) / (max - min)) * 100;
  const style = { "--range-progress": `${percentage}%` } as CSSProperties;

  return (
    <input
      aria-label={label}
      className="nova-range"
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(event) => onChange(Number(event.currentTarget.value))}
      style={style}
    />
  );
}

