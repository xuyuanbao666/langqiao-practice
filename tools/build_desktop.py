"""Build the portable Windows app from the same static assets as the website.

Use MinGW-w64 if available, or x86-64 Linux GCC and GNU ld with the i386pep
emulation. Both routes compile the GUI launcher for the Windows x64 ABI.
"""
from __future__ import annotations
import argparse
import base64
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "dist"
TARGET = WEB / "downloads" / "Qiaolian-Windows-x64.zip"
IMPORTS = {
    "KERNEL32": ("GetEnvironmentVariableW", "CreateDirectoryW", "GetLastError", "GetFileAttributesW",
                 "GetTempFileNameW", "CreateFileW", "WriteFile", "CloseHandle", "MoveFileExW", "DeleteFileW", "ExitProcess"),
    "SHELL32": ("ShellExecuteW",), "USER32": ("MessageBoxW",), "SHLWAPI": ("UrlCreateFromPathW",),
}
USAGE = """桥练 · 蓝桥杯算法训练台 1.0.1
Windows 10/11 x64 便携版

解压后双击 Qiaolian.exe。使用系统的 Edge 打开独立窗口；找不到 Edge 时会使用默认浏览器。
双语参考解法、题库和 Python / JavaScript 判题组件已内置，整个练习过程可离线使用。
应用文件保存在 %LOCALAPPDATA%\\QiaolianPractice。保留同一浏览器配置可继续使用原有草稿和记录。
每次运行样例只检查公开样例；提交评测检查该题的全部五组输入。
项目地址 https://github.com/xuyuanbao666/langqiao-practice
"""

def text(name):
    return (WEB / name).read_text(encoding="utf-8")

def pack_json(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")

def offline_page():
    html = text("index.html")
    icon = "data:image/png;base64," + base64.b64encode((WEB/"media/icon-192.png").read_bytes()).decode()
    html = html.replace("./media/icon-192.png", icon).replace('  <link rel="manifest" href="./manifest.webmanifest">\n', "")
    html = html.replace('<link rel="stylesheet" href="./app.css">', "<style>"+text("app.css")+"</style>")
    vendor = {name: text(name) for name in ("worker.js", "vendor/skulpt.min.js", "vendor/skulpt-stdlib.js")}
    init = "window.Q_BANK="+pack_json(json.loads(text("problems.json")))+";window.Q_ASSETS="+pack_json(vendor)+";"
    html = html.replace('<script src="./art.js" defer></script>', "<script>"+init+"</script>\n<script>"+text("art.js")+"</script>")
    for script in ("judge.js", "app.js"):
        html = html.replace(f'<script src="./{script}" defer></script>', "<script>"+text(script)+"</script>")
    html = html.replace("</body>", '<script type="text/plain" id="skulpt-license">'+text("vendor/LICENSE.txt")+"</script>\n</body>")
    return html.encode("utf-8")

def run(args, work):
    subprocess.run(args,cwd=work,check=True)

def build_windows(work, payload):
    (work/"practice.html").write_bytes(payload)
    (work/"payload.S").write_text('.section .rdata\n.balign 4\n.globl qiao_payload, qiao_payload_size\nqiao_payload:\n.incbin "practice.html"\nqiao_payload_size:\n.long .-qiao_payload\n')
    source = str(ROOT / "desktop" / "launcher.c")
    cross = shutil.which("x86_64-w64-mingw32-gcc")
    if cross:
        run([cross, "-Os", "-nostdlib", "-fno-builtin", "-mwindows", "-Wl,-e,app_entry,--no-insert-timestamp",
             "-s", source, "payload.S", "-o", "Qiaolian.exe", "-lshell32", "-luser32", "-lshlwapi", "-lkernel32"],work)
        return
    run(["gcc", "-std=c11", "-Os", "-fpie", "-mabi=ms", "-fshort-wchar", "-mno-red-zone",
         "-fno-builtin", "-fno-stack-protector", "-fno-asynchronous-unwind-tables", "-fno-unwind-tables",
         "-fno-ident", "-c",source,"-o","launcher.o"],work)
    # GNU ld reads ELF relocations from this object and links them into a PE32+ GUI image.
    # Import archives specify system DLL names only. The stub DLLs stay in the temporary directory.
    (work/"empty.s").write_text(".text\n")
    run(["as","-o","empty.o","empty.s"],work)
    run(["objcopy","-O","pe-x86-64","empty.o","empty.obj"],work)
    run(["as","-o","payload.o","payload.S"],work)
    run(["objcopy","-O","pe-x86-64","--set-section-flags",".rdata=alloc,load,readonly,data,contents","payload.o","payload.obj"],work)
    for dll, names in IMPORTS.items():
        definition = "LIBRARY "+dll+".dll\nEXPORTS\n"+"".join(f"{n}=placeholder.{n}\n" for n in names)
        (work/"imports.def").write_text(definition)
        run(["ld","-mi386pep","--dll","--entry","0","--no-insert-timestamp","--out-implib",dll+".a",
             "-o",dll+".dll","empty.obj","imports.def"],work)
    run(["ld","-mi386pep","--subsystem","windows","--major-subsystem-version","6","--minor-subsystem-version","0",
         "--no-insert-timestamp","--nxcompat","--dynamicbase","-s","-e","app_entry","-o","Qiaolian.exe","launcher.o",
         "payload.obj",*(dll+".a" for dll in IMPORTS)],work)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--html",type=Path,help="also write the self-contained offline page")
    args=parser.parse_args()
    payload=offline_page()
    if args.html:
        args.html.write_bytes(payload)
    with tempfile.TemporaryDirectory() as temp:
        work=Path(temp)
        build_windows(work,payload)
        TARGET.parent.mkdir(exist_ok=True)
        with zipfile.ZipFile(TARGET,"w",compression=zipfile.ZIP_DEFLATED,compresslevel=9) as archive:
            entries=[("Qiaolian.exe",(work/"Qiaolian.exe").read_bytes()),("使用说明.txt",USAGE.replace("\n","\r\n").encode("utf-8-sig")),("Skulpt-LICENSE.txt",(WEB/"vendor/LICENSE.txt").read_bytes())]
            for name,data in entries:
                info=zipfile.ZipInfo(name,(2026,1,1,0,0,0))
                info.external_attr=0o644 << 16
                archive.writestr(info,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
    print(TARGET, TARGET.stat().st_size, "bytes")
if __name__=="__main__":
    main()
