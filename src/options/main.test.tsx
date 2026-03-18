import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { OptionsApp } from "./main";

describe("OptionsApp", () => {
  const getMock = vi.fn();
  const setMock = vi.fn();
  const addListenerMock = vi.fn();
  const removeListenerMock = vi.fn();

  beforeEach(() => {
    getMock.mockReset();
    setMock.mockReset();
    addListenerMock.mockReset();
    removeListenerMock.mockReset();

    globalThis.chrome = {
      storage: {
        local: {
          get: getMock,
          set: setMock
        } as unknown as chrome.storage.LocalStorageArea,
        onChanged: {
          addListener: addListenerMock,
          removeListener: removeListenerMock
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

  it("updates the selected theme button immediately when a new theme is chosen", async () => {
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

    const blueButton = await screen.findByRole("button", { name: /blue/i });
    fireEvent.click(blueButton);

    expect(blueButton).toHaveClass("xpath-options__theme-button--active");
    expect(document.documentElement.style.getPropertyValue("--xpath-primary")).toBe("#1e88e5");
    expect(setMock).toHaveBeenCalledWith({ theme: "blue" });
  });

  it("uses a non-stretched theme card layout so the palette stays pinned to the top", async () => {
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

    const themeHeading = await screen.findByRole("heading", { name: "Theme" });
    const themeCard = themeHeading.closest("section");

    expect(themeCard).toHaveClass("xpath-options__card--theme");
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

  it("renders the language switcher in the options toolbar card and keeps about below theme", async () => {
    getMock.mockResolvedValue({
      language: "en",
      theme: "pink",
      autoInject: true,
      whitelist: [],
      blacklist: [],
      disableTextMatching: true,
      disableLabelMatching: true
    });

    const { container } = render(<OptionsApp />);

    await screen.findByRole("heading", { name: "Theme" });

    expect(container.querySelector(".xpath-options__lang-card .xpath-panel__select")).not.toBeNull();

    const side = container.querySelector(".xpath-options__side");
    const sideCards = side?.querySelectorAll("section");

    expect(sideCards).toHaveLength(2);
    expect(sideCards?.[0]).toHaveClass("xpath-options__card--theme");
    expect(sideCards?.[1]).toHaveClass("xpath-options__about");
  });

  it("renders about metadata and shows the full open source url", async () => {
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

    expect(await screen.findByText("版本 0.4.0")).toBeInTheDocument();
    expect(screen.getByText("本扩展不收集、存储或上传任何个人数据。")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /https:\/\/github\.com\/riko2chen\/xpath_tools/i })
    ).toHaveAttribute("href", "https://github.com/riko2chen/xpath_tools");
  });
});
