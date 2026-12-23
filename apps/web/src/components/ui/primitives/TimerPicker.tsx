import type { JSX } from "react";
import { useLanguage } from "../../../app/language";
import { Button } from "./Button";

interface TimerPickerProps {
  value: number;
  onChange: (value: number) => void;
  step?: number;
}

export function TimerPicker({ value, onChange, step = 15 }: TimerPickerProps): JSX.Element {
  const { t, say } = useLanguage();
  return (
    <div className="timer-picker" role="group" aria-label={t("Turn timer")}>
      <Button aria-label={say("secondsLess", { seconds: step })} onClick={() => onChange(Math.max(0, value - step))}>
        −{step}
      </Button>
      <output className="timer-picker__value" aria-live="polite">
        {value === 0 ? t("Untimed") : say("seconds", { seconds: value })}
      </output>
      <Button aria-label={say("secondsMore", { seconds: step })} onClick={() => onChange(value + step)}>
        +{step}
      </Button>
    </div>
  );
}
