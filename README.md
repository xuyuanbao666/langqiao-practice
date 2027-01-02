<h1 align="center">桥练 · 蓝桥杯算法训练台</h1>

<p align="center">18 道原创题，6 个专题。用 Python 或 JavaScript 在浏览器里写代码、跑样例、看失败用例。</p>

<p align="center">
  <a href="https://github.com/xuyuanbao666/langqiao-practice/raw/refs/heads/main/dist/downloads/Qiaolian-Windows-x64.zip">Windows x64 下载</a> &nbsp;·&nbsp; <a href="dist/problems.json">查看题库</a> &nbsp;·&nbsp; <a href="https://github.com/xuyuanbao666/langqiao-practice/actions/workflows/checks.yml">判题检查</a> &nbsp;·&nbsp; <a href="README.en.md">English</a>
</p>

<p align="center">
  <img src="docs/readme/ticket.svg" width="100%" alt="车票校验码第一组样例。3、0、2、0、5 逐位相加，结果为 10。">
</p>

## 从一张车票开始

在「全部题库」搜索 [LQ-001 车票校验码](dist/problems.json)。输入 `30205`，逐位相加得到 `10`。再试试 `0008`，前导零不影响答案。输入最长有 1,000 位，可以直接按字符遍历。

1. 选择 Python 或 JavaScript。Python 从 `input()` 读取，用 `print()` 输出。JavaScript 在 `solve(input)` 中返回答案。
2. 点击「运行样例」检查两组公开数据，再点「提交评测」检查本题全部五组。出错时，可展开对比输入、期望值和实际结果。
3. 按题目和语言保存草稿，收藏想重做的题目。网页与 Windows 应用各自保存进度。

| 专题 | 可以先做 | 练习重点 |
| --- | --- | --- |
| 基础模拟 | 车票校验码 | 数位拆分 |
| 排序与序列 | 不重样的路标 | 滑动窗口 |
| 前缀与差分 | 沿河里程 | 区间求和 |
| 查找与优化 | 第一班摆渡车 | 二分查找 |
| 动态规划 | 远足背包 | 容量与选取 |
| 图论搜索 | 跨河最短路 | 路径代价 |

## 两种打开方式

**Windows 10 / 11 x64。** 下载 [便携版 1.0.1](https://github.com/xuyuanbao666/langqiao-practice/raw/refs/heads/main/dist/downloads/Qiaolian-Windows-x64.zip)，解压后运行 `Qiaolian.exe`。程序把内置页面写入当前用户的本地应用目录，优先用 Edge 独立窗口打开，也可使用默认浏览器。软件包未签名，无需预装 Python 或 Node.js。

<details>
<summary>校验 Windows ZIP</summary>

[构建和内容核验记录](https://github.com/xuyuanbao666/langqiao-practice/actions/runs/52450665014) · SHA-256

```text
032170a008b53c83913ecc5a1859a984469fa6dc07da13db917d89adb59aa93e
```

</details>

**网页。** 使用 Python 3 在仓库根目录启动本机静态服务。

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

打开 <http://127.0.0.1:8000/>。部署时以 `dist/` 作为网站根目录。手机访问 HTTPS 站点后可添加到主屏幕，等安装面板显示「本设备的离线题库已就绪」再断网。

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

## 许可范围

桥练的原创判题逻辑、参考解法、网页代码和 Windows 启动器采用 [MIT 许可证](LICENSE)。

题面和插画不在本次软件许可范围内。Skulpt 的运行时与内置库请参见 [上游许可](dist/vendor/LICENSE.txt) 和 [版本来源](dist/vendor/ORIGIN.txt)。
