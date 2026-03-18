# XPath Tools

[![Release](https://img.shields.io/github/v/tag/riko2chen/xpath_tools?label=version)](https://github.com/riko2chen/xpath_tools/releases)
[![Build](https://img.shields.io/github/actions/workflow/status/riko2chen/xpath_tools/release.yml?label=build)](https://github.com/riko2chen/xpath_tools/actions/workflows/release.yml)

[English](#english) | [中文](#中文)

## English

### What Is This

XPath Tools is a Chrome extension for inspecting web page elements and generating XPath selectors.

It helps you quickly find a usable XPath for the current element, compare multiple XPath options, and verify the result directly on the page.

### Installation

There are currently 3 recommended ways to install this extension:

#### 1. Chrome Web Store

Status: Coming soon

#### 2. Download from GitHub Release

Recommended for most users.

Steps:

1. Open the GitHub Releases page:
   `https://github.com/riko2chen/xpath_tools/releases`
2. Download the latest release package
3. Unzip the downloaded file locally
4. Open `chrome://extensions`
5. Turn on `Developer mode`
6. Click `Load unpacked`
7. Select the unzipped extension folder

After loading, click the extension icon to open the Side Panel.

#### 3. Build it yourself

1. Download or clone this project to your local machine
2. Install dependencies

```bash
npm install
```

3. Build the extension

```bash
npm run build
```

4. Open `chrome://extensions`
5. Turn on `Developer mode`
6. Click `Load unpacked`
7. Select the `dist/` folder in this project

### Features

- Use `Shift + Hover` to inspect the current page element
- Show a `Best Match` XPath for the selected element
- Provide `More Options` when multiple XPath candidates are available
- Support direct XPath editing and real-time page highlight feedback
- Support manual page injection and auto apply while the Side Panel is open
- Support theme switching and language switching
- Support copy buttons and copy success toast feedback

---

## 中文

### 项目介绍

XPath Tools 是一个用于检查网页元素并生成 XPath 选择器的 Chrome 插件。

它可以帮助你快速拿到当前元素可用的 XPath，比较多个 XPath 方案，并直接在页面上验证结果。

### 安装方式

目前推荐 3 种安装方式：

#### 1. Chrome Web Store

状态：进行中

#### 2. 直接下载安装

推荐大多数用户优先使用这种方式。

具体步骤：

1. 打开 GitHub Releases 页面：
   `https://github.com/riko2chen/xpath_tools/releases`
2. 下载最新版本的发布包
3. 将下载好的压缩包解压到本地目录
4. 打开 `chrome://extensions`
5. 打开右上角的 `Developer mode`
6. 点击 `Load unpacked`
7. 选择刚刚解压出来的插件目录

加载完成后，点击扩展图标即可打开 Side Panel。

#### 3. 自行编译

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

### 主要功能

- 支持通过 `Shift + Hover` 检查当前页面元素
- 为选中的元素生成一个 `Best Match` XPath
- 当存在多个可用 XPath 时，提供 `More Options`
- 支持直接编辑 XPath，并实时联动页面高亮
- 支持在 Side Panel 打开时自动生效，也支持手动注入当前页面
- 支持主题切换和语言切换
- 支持一键复制，并在复制成功后显示 Toast 提示
