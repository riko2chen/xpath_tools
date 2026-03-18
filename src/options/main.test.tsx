import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { OptionsApp } from "./main";

describe("OptionsApp", () => {
  const getMock = vi.fn();
  const setMock = vi.fn();

  beforeEach(() => {
    getMock.mockReset();
    setMock.mockReset();

    globalThis.chrome = {
      storage: {
        local: {
          get: getMock,
          set: setMock
        } as unknown as chrome.storage.LocalStorageArea,
        onChanged: {
          addListener: vi.fn(),
          removeListener: vi.fn()
        }
      }
    } as unknown as typeof chrome;
  });

  it("renders in the saved language and updates when the language selector changes", async () => {
    getMock.mockResolvedValue({
      language: "zh-CN",
      theme: "pink",
      autoInject: true,
      whitelist: [],
      blacklist: [],
      disableTextMatching: true,
      disableLabelMatching: true
    });

    render(<OptionsApp />);

    expect(await screen.findByRole("heading", { name: "XPath Tools 设置" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("语言"), {
      target: { value: "en" }
    });

    await waitFor(() => {
      expect(setMock).toHaveBeenCalledWith({ language: "en" });
    });
    expect(await screen.findByRole("heading", { name: "XPath Tools Settings" })).toBeInTheDocument();
  });

  it("accepts semicolon-separated domain lists", async () => {
    getMock.mockResolvedValue({
      language: "en",
      theme: "pink",
      autoInject: true,
      whitelist: [],
      blacklist: [],
      disableTextMatching: true,
      disableLabelMatching: true
    });

    render(<OptionsApp />);

    const whitelist = await screen.findByLabelText("Whitelist Domains");
    fireEvent.change(whitelist, {
      target: { value: "example.com; app.example.com" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Save Whitelist" }));

    await waitFor(() => {
      expect(setMock).toHaveBeenCalledWith({
        whitelist: ["example.com", "app.example.com"]
      });
    });
  });

  it("applies theme variables to the document when the theme changes", async () => {
    getMock.mockResolvedValue({
      language: "en",
      theme: "pink",
      autoInject: true,
      whitelist: [],
      blacklist: [],
      disableTextMatching: true,
      disableLabelMatching: true
    });

    render(<OptionsApp />);

    fireEvent.click(await screen.findByRole("button", { name: /blue/i }));

    expect(document.documentElement.style.getPropertyValue("--xpath-primary")).toBe("#1e88e5");
    expect(document.body.style.getPropertyValue("--xpath-primary-container")).toBe("#e3f2fd");
  });

  it("localizes theme option labels", async () => {
    getMock.mockResolvedValue({
      language: "zh-CN",
      theme: "pink",
      autoInject: true,
      whitelist: [],
      blacklist: [],
      disableTextMatching: true,
      disableLabelMatching: true
    });

    render(<OptionsApp />);

    expect(await screen.findByRole("button", { name: /粉色/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /深紫/i })).toBeInTheDocument();
  });
});
