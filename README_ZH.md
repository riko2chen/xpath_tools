# XPath Tools

[![Release](https://img.shields.io/github/v/tag/riko2chen/xpath_tools?label=version)](https://github.com/riko2chen/xpath_tools/releases)
[![Build](https://img.shields.io/github/actions/workflow/status/riko2chen/xpath_tools/release.yml?label=build)](https://github.com/riko2chen/xpath_tools/actions/workflows/release.yml)
[![Twitter](https://img.shields.io/badge/Twitter-%40riko__time-111111?logo=x&logoColor=white)](https://x.com/riko_time)
[![小红书](https://img.shields.io/badge/%E5%B0%8F%E7%BA%A2%E4%B9%A6-Riko%20Chen-FF2442?logoColor=white)](https://www.xiaohongshu.com/user/profile/67348b6a000000001d02e658)

[English README](./README.md)

XPath Tools 是一个用于检查网页元素并生成稳定 XPath 选择器的 Chrome 插件，主要通过 Side Panel 完成整个操作流程。

它支持通过 `Shift + Hover` 检查当前元素，对多个 XPath 候选进行比较，直接编辑 XPath，并在页面上实时验证命中结果。

## 页面截图

![XPath Tools 侧边栏](./pic/screenshot_zh.png)

## 安装方式

目前提供 3 种安装方式。

### 1. Chrome Web Store

推荐大多数用户优先使用这种方式。

已上架：
<https://chromewebstore.google.com/detail/xpath-tools/dgcngfeodlpcgpihinndjhabeifmjcmc>

文字版搜索安装方式：

1. 打开 Chrome 浏览器
2. 在 Google 中搜索 `XPath Tools Chrome extension` 或 `XPath Tools`
3. 打开名称为 `XPath Tools` 的 Chrome Web Store 结果
4. 确认插件名称和发布者信息无误
5. 点击 `Add to Chrome`
6. 在弹窗中确认安装

安装完成后，点击扩展图标即可打开 Side Panel。

### 2. 从 GitHub Releases 下载安装

如果你希望手动安装，或者需要一份本地解压后的插件目录，可以使用这种方式。

1. 打开 Releases 页面：<https://github.com/riko2chen/xpath_tools/releases>
2. 下载最新版本的发布包
3. 将下载好的压缩包解压到本地目录
4. 打开 `chrome://extensions`
5. 打开右上角的 `Developer mode`
6. 点击 `Load unpacked`
7. 选择刚刚解压出来的插件目录

加载完成后，点击扩展图标即可打开 Side Panel。

### 3. 自行编译

1. 先把这个项目下载或克隆到本地
2. 安装依赖

```bash
npm install
```

3. 构建插件

```bash
npm run build
```

4. 打开 `chrome://extensions`
5. 打开右上角的 `Developer mode`
6. 点击 `Load unpacked`
7. 选择当前项目里的 `dist/` 目录

## 主要功能

- 支持通过 `Shift + Hover` 检查当前页面元素
- 为选中的元素生成唯一的 `Best Match` XPath
- 当存在多个可用 XPath 时，提供 `More Options`
- 支持直接编辑 XPath，并实时联动页面高亮
- 支持在 Side Panel 打开时自动注入，也支持手动注入当前页面
- 支持主题切换和 20 种界面语言
- 支持一键复制，并在复制成功后显示 Toast 提示

## 支持作者

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-rikochen-FFDD00?logo=buymeacoffee&logoColor=000000)](https://buymeacoffee.com/rikochen)

开源地址：
<https://github.com/riko2chen/xpath_tools>

Buy Me a Coffee 链接：
<https://buymeacoffee.com/rikochen>

Buy Me a Coffee 二维码：

<img src="https://riko2chen.github.io/buymeacoffee/qrcode_buymeacoffee.png" alt="Buy Me a Coffee QR" width="180" />

微信二维码：

<img src="https://riko2chen.github.io/buymeacoffee/qrcode_wechat.png" alt="WeChat QR" width="120" />
