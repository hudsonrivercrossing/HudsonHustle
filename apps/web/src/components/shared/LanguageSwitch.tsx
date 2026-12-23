import type { JSX } from "react";
import { useLanguage, type Language } from "../../app/language";

const choices: Array<{ value: Language; label: string; name: string }> = [
  { value: "en", label: "EN", name: "English" },
  { value: "zh", label: "中文", name: "中文" }
];

/** Two buttons, one lit: the language the interface is in, changeable at any time. Each is named in its own language. */
export function LanguageSwitch({ className = "" }: { className?: string }): JSX.Element {
  const { language, setLanguage } = useLanguage();
  return (
    <div className={["language-switch", className].filter(Boolean).join(" ")} role="group" aria-label="Language · 语言">
      {choices.map((choice) => (
        <button
          key={choice.value}
          type="button"
          className="language-switch__choice"
          lang={choice.value === "zh" ? "zh-Hans" : "en"}
          aria-pressed={language === choice.value}
          aria-label={choice.name}
          onClick={() => setLanguage(choice.value)}
        >
          {choice.label}
        </button>
      ))}
    </div>
  );
}
