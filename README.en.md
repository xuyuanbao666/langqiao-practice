<h1 align="center">Qiaolian</h1>

<p align="center">Practice 18 original algorithm problems with in-browser checks and Python and JavaScript solutions.</p>

<p align="center">
  <a href="https://github.com/xuyuanbao666/langqiao-practice/raw/refs/heads/main/dist/downloads/Qiaolian-Windows-x64.zip">Windows x64 ZIP</a> &nbsp;·&nbsp; <a href="dist/problems.json">Problem set</a> &nbsp;·&nbsp; <a href="https://github.com/xuyuanbao666/langqiao-practice/actions/workflows/checks.yml">Judge checks</a> &nbsp;·&nbsp; <a href="README.md">简体中文</a>
</p>

<p align="center">
  <img src="docs/readme/ticket.svg" width="100%" alt="The first sample in the practice set. Adding the five digits of ticket 30205 gives 10.">
</p>

## Solve the first problem

Search for `LQ-001` or `车票校验码` in the [problem set](dist/problems.json). Sum the digits in a ticket number up to 1,000 characters long. The input `30205` gives `10`. The input `0008` gives `8`.

Pick Python with `input()` and `print()` or JavaScript with `solve(input)`. Run two examples, then submit to check all five cases. The interface, problem statements and hints are in Chinese. Each problem has reference solutions in both languages.

## Run offline

- **Windows 10/11 x64** — Extract the unsigned [portable ZIP](https://github.com/xuyuanbao666/langqiao-practice/raw/refs/heads/main/dist/downloads/Qiaolian-Windows-x64.zip) and open `Qiaolian.exe`. No separate language runtime is needed. Check the SHA-256 in the [Chinese guide](README.md).
- **Browser** — Serve the static files from the repository root with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open <http://127.0.0.1:8000/>. The browser and desktop versions store progress separately. Hosted installations require a supported HTTPS origin for offline caching.

## How judging works

Each case runs in a worker with a 3.5-second wall-clock limit and 262,144-character output limit. Output is compared token by token. Python uses [Skulpt](dist/vendor/LICENSE.txt) with a subset of Python 3. Cases ship with the app for self-study.

Run `node tools/check.mjs` with Node.js 18 or later. The [self-check](tools/check.mjs) exercises solutions in both languages, including extra boundary cases. The [desktop builder](tools/build_desktop.py) can also export standalone HTML. This is an independent practice project with original problems.

## License

Qiaolian’s original judging logic, reference solutions, web application code and Windows launcher are covered by the [MIT License](LICENSE).

Problem statements and illustrations are outside this software grant. The bundled Skulpt runtime and libraries retain their [original license](dist/vendor/LICENSE.txt) and [source information](dist/vendor/ORIGIN.txt).
