import { fireEvent, render, screen } from "@testing-library/react";
import type { Locale } from "../../i18n/config";
import LanguageSwitcher from "./LanguageSwitcher";

describe("LanguageSwitcher", () => {
  it("shows only complete locales", () => {
    render(
      <LanguageSwitcher
        label="Language"
        value="en"
        onChange={() => undefined}
      />
    );

    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(20);
    expect(options.map((option) => option.textContent)).toEqual(
      expect.arrayContaining(["English", "简体中文", "日本語", "Français", "العربية", "Українська"])
    );
  });

  it("falls back to the default locale when the current value is hidden", () => {
    render(
      <LanguageSwitcher
        label="Language"
        value={"cs" as Locale}
        onChange={() => undefined}
      />
    );

    expect(screen.getByRole("combobox")).toHaveValue("en");
  });

  it("emits the selected exposed locale", () => {
    const handleChange = vi.fn();

    render(
      <LanguageSwitcher
        label="Language"
        value="en"
        onChange={handleChange}
      />
    );

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "zh-CN" }
    });

    expect(handleChange).toHaveBeenCalledWith("zh-CN");
  });
});
