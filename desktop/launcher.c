/* 64-bit Windows launcher. The generated payload is a self-contained HTML app. */
#include <stddef.h>
#include <stdint.h>

typedef uint32_t DWORD;
typedef int32_t BOOL;
typedef void *HANDLE;
typedef const wchar_t *Text;
#define MAX_PATH_CHARS 260
#define INVALID_HANDLE ((HANDLE)(intptr_t)-1)

extern DWORD GetEnvironmentVariableW(Text, wchar_t *, DWORD);
extern BOOL CreateDirectoryW(Text, void *);
extern DWORD GetLastError(void);
extern DWORD GetFileAttributesW(Text);
extern unsigned int GetTempFileNameW(Text, Text, unsigned int, wchar_t *);
extern HANDLE CreateFileW(Text, DWORD, DWORD, void *, DWORD, DWORD, HANDLE);
extern BOOL WriteFile(HANDLE, const void *, DWORD, DWORD *, void *);
extern BOOL CloseHandle(HANDLE);
extern BOOL MoveFileExW(Text, Text, DWORD);
extern BOOL DeleteFileW(Text);
extern HANDLE ShellExecuteW(HANDLE, Text, Text, Text, Text, int);
extern int32_t UrlCreateFromPathW(Text, wchar_t *, DWORD *, DWORD);
extern int MessageBoxW(HANDLE, Text, Text, unsigned int);
extern void ExitProcess(unsigned int);
extern const unsigned char qiao_payload[];
extern const DWORD qiao_payload_size;

static wchar_t folder[MAX_PATH_CHARS], page[MAX_PATH_CHARS], temporary[MAX_PATH_CHARS];
static wchar_t browser[MAX_PATH_CHARS], uri[4096], arguments[4200];

static BOOL append(wchar_t *dest, size_t cap, Text extra) {
    size_t i = 0;
    while (i < cap && dest[i]) ++i;
    while (i + 1 < cap && *extra) dest[i++] = *extra++;
    if (i >= cap) return 0;
    dest[i] = 0;
    return *extra == 0;
}
static BOOL load_env(wchar_t *target, Text name) {
    DWORD n = GetEnvironmentVariableW(name, target, MAX_PATH_CHARS);
    return n && n < MAX_PATH_CHARS;
}
static BOOL install_page(void) {
    if (!load_env(folder, L"LOCALAPPDATA") || !append(folder, MAX_PATH_CHARS, L"\\QiaolianPractice")) return 0;
    if (!CreateDirectoryW(folder, NULL) && GetLastError() != 183) return 0;
    if (!append(page, MAX_PATH_CHARS, folder) || !append(page, MAX_PATH_CHARS, L"\\practice.html")) return 0;
    if (!GetTempFileNameW(folder, L"QPL", 0, temporary)) return 0;
    HANDLE f = CreateFileW(temporary, 0x40000000u, 0, NULL, 2, 0x80u, NULL);
    DWORD written = 0;
    BOOL ok = 0;
    if (f != INVALID_HANDLE) {
        ok = WriteFile(f, qiao_payload, qiao_payload_size, &written, NULL) && written == qiao_payload_size;
        if (!CloseHandle(f)) ok = 0;
    }
    if (ok && MoveFileExW(temporary, page, 0x1u | 0x8u)) return 1;
    DeleteFileW(temporary);
    return 0;
}
static BOOL open_edge(Text env_name) {
    if (!load_env(browser, env_name) || !append(browser, MAX_PATH_CHARS, L"\\Microsoft\\Edge\\Application\\msedge.exe")) return 0;
    if (GetFileAttributesW(browser) == 0xffffffffu) return 0;
    return (intptr_t)ShellExecuteW(NULL, L"open", browser, arguments, NULL, 1) > 32;
}
void app_entry(void) {
    if (!install_page()) {
        MessageBoxW(NULL, L"无法写入本地应用目录。请检查磁盘空间和当前用户的目录权限。", L"桥练", 0x10);
        ExitProcess(1); return;
    }
    DWORD chars = 4096;
    if (UrlCreateFromPathW(page, uri, &chars, 0) >= 0 &&
            append(arguments, 4200, L"--app=\"") && append(arguments, 4200, uri) && append(arguments, 4200, L"\"")) {
        if (open_edge(L"ProgramFiles(x86)") || open_edge(L"ProgramFiles") || open_edge(L"LOCALAPPDATA")) {
            ExitProcess(0); return;
        }
    }
    if ((intptr_t)ShellExecuteW(NULL, L"open", page, NULL, NULL, 1) <= 32) {
        MessageBoxW(NULL, page, L"请使用现代浏览器打开以下离线文件", 0x40);
        ExitProcess(2); return;
    }
    ExitProcess(0);
}
