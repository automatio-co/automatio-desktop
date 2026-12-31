# Automatio for Windows, macOS and Linux

[Automatio](https://automatio.ai) is one AI agent for automation, coding and research, in one chat. You describe a job in plain words. The agent opens a real browser, does research, writes and runs code, and brings back the finished result.

This is its desktop app. It shows our own web service, automatio.ai, in a window of its own, and adds a tray icon, a shortcut that opens a new chat from any program, notices when a task is finished or needs an answer, and `automatio://` links.

**You need an internet connection and an Automatio account.** An account is free to start with 1,000 credits, no card. Paid plans start at $18 a month. Automatio uses generative AI, which can make mistakes: check important results.

**[Download the newest version](https://github.com/automatio-co/automatio-desktop/releases/latest)**

| System | File |
|---|---|
| Windows 10 and 11 | `windows-x64-setup.exe`; on an ARM computer `windows-arm64-setup.exe`. For administrators: `.msi`. Without installing: `portable.zip` |
| Linux | `.AppImage`, `.deb` (Ubuntu 22.04, Debian 12 and newer) or `.rpm` (Fedora); x64 and arm64 |
| macOS 11 and newer, **preview** | `macos-universal.dmg`, for Apple silicon and Intel. Read the note below first |

## Windows warns on the first start

The Windows files are not signed by a publisher yet. So Windows shows a blue window, "Windows protected your PC", when you start the setup for the first time. It says that Windows does not know the file yet, not that it found something bad in it.

1. Take the file only from the release page above.
2. Check its checksum (next section).
3. In the blue window press **More info**, then **Run anyway**.

If you would rather wait for a signed version, use Automatio in your browser at [automatio.ai](https://automatio.ai). It is the same service.

## Check a file

`SHA256SUMS.txt` on the release page has the checksum of every file. The one you compute has to be the same.

Windows, in PowerShell, in the folder with the file:

```powershell
Get-FileHash .\Automatio-1.0.0-windows-x64-setup.exe -Algorithm SHA256
```

Linux, with `SHA256SUMS.txt` in the same folder:

```bash
sha256sum --check --ignore-missing SHA256SUMS.txt
```

macOS:

```bash
shasum -a 256 Automatio-1.0.0-macos-universal.dmg
```

A different checksum means a different file: delete it and write to us.

## macOS is a preview

The macOS app is not signed with an Apple Developer ID and not checked by Apple yet. A current macOS refuses to open it at first; it can be allowed in System Settings, Privacy & Security. We suggest that you use Automatio in your browser on a Mac until the signed version is here.

## Good to know

- **Install without a question:** `Automatio-…-setup.exe /S`, or `msiexec /i Automatio-….msi /qn`. The `setup.exe` installs for you alone and needs no administrator.
- **Remove:** as any other program. The Windows `setup.exe` asks whether the app's data goes too, and takes it when removed without a question (`uninstall.exe /S`). On macOS and Linux use "Remove all data from this computer" in the app's settings first, if you want its data gone too.
- **Updates:** the app looks once a day and asks before it installs one. It accepts only updates that carry our own signature. You can switch the look-up off.
- **Privacy:** the app itself collects nothing. What you do inside Automatio follows its [privacy policy](https://automatio.ai/privacy).
- **Not there on Linux:** voice calls. The shortcut from other programs does not work under Wayland.

The app is free of charge and closed source; its [licence](LICENSE.txt) lets you pass on the unchanged files. Made by Automatio OÜ, Tallinn, Estonia. Questions and problems: [support@automatio.ai](mailto:support@automatio.ai).
