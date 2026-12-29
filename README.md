# 桥练 · 蓝桥杯算法训练台

一个面向蓝桥杯备赛的中文算法练习网站，附 Windows x64 离线应用。18 道原创练习分为基础模拟、排序与序列、前缀与差分、查找与优化、动态规划和图论搜索六个专题。每题含题面、输入输出格式、两组样例、三组补充测试、提示及 Python、JavaScript 两种参考解法。

## 下载 Windows 版

Windows x64 便携版 1.0.1 和网页版均包含 18 道题的双语参考解法。[自动检查记录](https://github.com/xuyuanbao666/langqiao-practice/actions/runs/52450665014) 覆盖判题自检、Windows 启动与内嵌页面校验。此包未进行代码签名。

ZIP 的 SHA-256 为 `032170a008b53c83913ecc5a1859a984469fa6dc07da13db917d89adb59aa93e`。

[下载 Qiaolian-Windows-x64.zip](https://github.com/xuyuanbao666/langqiao-practice/raw/refs/heads/main/dist/downloads/Qiaolian-Windows-x64.zip)

在 Windows 10 或 11 的 64 位电脑上解压，双击 `Qiaolian.exe`。应用将内置页面写入当前用户的本地应用目录，优先在 Edge 独立窗口打开，也支持使用默认现代浏览器打开。题库、界面和判题组件都在包内，无需安装 Python 或 Node.js。

## 打开网站

安装了 Python 3 的电脑可从仓库根目录运行以下命令，然后在浏览器打开终端显示的端口，默认地址为 `http://localhost:8000/`。

```sh
python -m http.server 8000 --directory dist
```

部署时将 `dist/` 作为静态网站根目录即可。手机访问 HTTPS 部署后，可在应用内点「安装应用」，或从浏览器菜单添加到主屏幕。首次加载完成后，在安装面板看到「本设备的离线题库已就绪」即可断网练习。

## 第一次练习

1. 在「全部题库」搜索「车票校验码」，或按难度选择「入门」。
2. 选择 Python 或 JavaScript 并编写代码。Python 用 `input()` 和 `print()`，JavaScript 用 `solve(input)` 接收完整输入并返回答案。
3. 「运行样例」检查两组公开样例，「提交评测」检查本题全部五组数据并记录结果。展开失败项可对照输入、期望输出和实际输出。还可自行输入数据运行。
4. 点击书签收藏题目，在「练习记录」查看每次提交。草稿按题目及语言分别保存，收藏、草稿和进度保存在当前浏览器配置中。网页与 Windows 版各自保存记录。

## 判题与本地构建

每组测试在独立 Worker 中运行。每组墙钟限时 3.5 秒，输出上限为 262,144 个字符，按空白分隔比较输出。Python 使用随包分发的 Skulpt，支持常见 Python 3 语法和部分标准库。JavaScript 使用设备浏览器的引擎。评测数据随应用分发，适合个人自测。

执行题库与运行时校验需要 Node.js 18 或更新版本。

```sh
node tools/check.mjs
```

[题库持续集成](https://github.com/xuyuanbao666/langqiao-practice/actions/workflows/checks.yml) 会用随包判题脚本依次执行两种语言的解法，覆盖每题的 5 组数据以及 7 组额外边界数据。大输入由自检脚本即时生成，包括 10 万班次的二分查找和 1 万次区间查询。

在 x86-64 Linux 上使用 Python 3、MinGW-w64，或带 PE 链接支持的 GNU GCC/binutils，即可重新生成 Windows 包。可选的 `--html` 同时导出双击即可使用的离线单文件网页。

```sh
python3 tools/build_desktop.py --html Qiaolian-Offline.html
```

| 目录 | 内容 |
| --- | --- |
| `dist/` | 可直接部署的网站、题库和 Windows 下载包 |
| `desktop/launcher.c` | Windows 便携应用的入口 |
| `tools/` | 构建和题库自检 |
| `dist/vendor/` | Skulpt 运行时、内置库和版权许可 |

题目及桥梁插画为本项目原创。桥练是独立备赛工具，与赛事主办方无隶属关系。Python 组件来自 [Skulpt](https://github.com/skulpt/skulpt-dist)，许可随附于 [vendor/LICENSE.txt](dist/vendor/LICENSE.txt)。
