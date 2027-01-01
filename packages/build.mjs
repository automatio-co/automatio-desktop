// Writes the packages of one published release for the package managers:
//   node packages/build.mjs 1.0.0     into out/{winget,scoop,chocolatey,homebrew,aur}
// The checksums are the ones of the release's own SHA256SUMS.txt.
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const version = process.argv[2];
const release = `https://github.com/automatio-co/automatio-desktop/releases/download/v${version}`;
const answer = await fetch(`${release}/SHA256SUMS.txt`);
if (!answer.ok) {
  throw new Error(`No release ${version}: ${answer.status}`);
}
const sums = Object.fromEntries((await answer.text()).trim().split("\n").map((line) => line.split(/\s+/).reverse()));
const file = (rest) => {
  const name = `Automatio-${version}-${rest}`;
  if (!sums[name]) {
    throw new Error(`${name} is not in SHA256SUMS.txt`);
  }
  return { url: `${release}/${name}`, sha: sums[name] };
};
const site = "https://automatio.ai";
const licence = "https://github.com/automatio-co/automatio-desktop/blob/main/LICENSE.txt";
rmSync("out", { recursive: true, force: true });

// winget
const id = "Automatio.Desktop";
const winget = `out/winget/manifests/a/Automatio/Desktop/${version}`;
mkdirSync(winget, { recursive: true });
const manifest = (name, schema, lines) =>
  writeFileSync(
    `${winget}/${name}.yaml`,
    `# yaml-language-server: $schema=https://aka.ms/winget-manifest.${schema}.1.28.0.schema.json\n\nPackageIdentifier: ${id}\nPackageVersion: ${version}\n${lines.trim()}\nManifestType: ${schema}\nManifestVersion: 1.28.0\n`
  );
manifest(id, "version", "DefaultLocale: en-US");
const [x64, arm64] = [file("windows-x64-setup.exe"), file("windows-arm64-setup.exe")];
manifest(`${id}.installer`, "installer", `
MinimumOSVersion: 10.0.19041.0
InstallerType: nullsoft
Scope: user
InstallModes:
- interactive
- silent
- silentWithProgress
UpgradeBehavior: install
Protocols:
- automatio
ProductCode: Automatio
Installers:
- Architecture: x64
  InstallerUrl: ${x64.url}
  InstallerSha256: ${x64.sha.toUpperCase()}
- Architecture: arm64
  InstallerUrl: ${arm64.url}
  InstallerSha256: ${arm64.sha.toUpperCase()}`);
manifest(`${id}.locale.en-US`, "defaultLocale", `
PackageLocale: en-US
Publisher: Automatio OÜ
PublisherUrl: ${site}
PublisherSupportUrl: ${site}/docs
PrivacyUrl: ${site}/privacy
Author: Automatio OÜ
PackageName: Automatio
PackageUrl: ${site}
License: Proprietary
LicenseUrl: ${licence}
Copyright: Automatio OÜ
ShortDescription: AI agent for automation, coding and research, in one chat
Description: |-
  Automatio is one AI agent for automation, coding and research, in one chat. You describe a job in plain words. The agent opens a real browser, does research, writes and runs code, and brings back the finished result.
  This is its desktop app. It shows our own web service, automatio.ai, in a window of its own, and adds a tray icon, a shortcut that opens a new chat from any program, and notices when a task is finished or needs an answer.
  It needs an internet connection and an Automatio account. An account is free to start with 1,000 credits, no card. Paid plans start at $18 a month.
Moniker: automatio-desktop
Tags:
- agent
- ai
- assistant
- coding
- research
ReleaseNotesUrl: https://github.com/automatio-co/automatio-desktop/releases/tag/v${version}`);

// Scoop
const [zip64, zipArm] = [file("windows-x64-portable.zip"), file("windows-arm64-portable.zip")];
const next = (rest) => `https://github.com/automatio-co/automatio-desktop/releases/download/v$version/Automatio-$version-${rest}`;
mkdirSync("out/scoop", { recursive: true });
writeFileSync("out/scoop/automatio-desktop.json", `${JSON.stringify({
  version,
  description: "AI agent for automation, coding and research, in a window of its own. Needs an Automatio account.",
  homepage: site,
  license: { identifier: "Proprietary", url: licence },
  architecture: { "64bit": { url: zip64.url, hash: zip64.sha }, arm64: { url: zipArm.url, hash: zipArm.sha } },
  shortcuts: [["automatio-desktop.exe", "Automatio"]],
  checkver: { github: "https://github.com/automatio-co/automatio-desktop" },
  autoupdate: {
    architecture: { "64bit": { url: next("windows-x64-portable.zip") }, arm64: { url: next("windows-arm64-portable.zip") } },
    hash: { url: "$baseurl/SHA256SUMS.txt" },
  },
}, null, 4)}\n`);

// Chocolatey
cpSync("packages/chocolatey", "out/chocolatey", { recursive: true });
const msi = file("windows-x64.msi");
const script = "out/chocolatey/tools/chocolateyInstall.ps1";
writeFileSync(script, readFileSync(script, "utf8").replace("{URL}", msi.url).replace("{SHA256}", msi.sha));

// Homebrew, for our own tap (automatio-co/homebrew-tap, Casks/)
mkdirSync("out/homebrew", { recursive: true });
const dmg = file("macos-universal.dmg");
writeFileSync("out/homebrew/automatio-desktop.rb", `cask "automatio-desktop" do
  version "${version}"
  sha256 "${dmg.sha}"

  url "${dmg.url.replaceAll(version, "#{version}")}",
      verified: "github.com/automatio-co/automatio-desktop/"
  name "Automatio"
  desc "AI agent for automation, coding and research"
  homepage "${site}/"

  livecheck do
    url :url
    strategy :github_latest
  end

  auto_updates true
  depends_on macos: :big_sur

  app "Automatio.app"

  zap trash: [
    "~/Library/Application Support/ai.automatio.Automatio",
    "~/Library/Caches/ai.automatio.Automatio",
    "~/Library/LaunchAgents/Automatio.plist",
    "~/Library/Logs/ai.automatio.Automatio",
    "~/Library/Preferences/ai.automatio.Automatio.plist",
    "~/Library/Saved Application State/ai.automatio.Automatio.savedState",
    "~/Library/WebKit/ai.automatio.Automatio",
  ]
end
`);

// Arch Linux
const text = await fetch(`https://raw.githubusercontent.com/automatio-co/automatio-desktop/v${version}/LICENSE.txt`);
if (!text.ok) {
  throw new Error(`No LICENSE.txt at v${version}: ${text.status}`);
}
const licenceSha = createHash("sha256").update(Buffer.from(await text.arrayBuffer())).digest("hex");
const [debX, debArm] = [file("linux-x64.deb"), file("linux-arm64.deb")];
mkdirSync("out/aur", { recursive: true });
writeFileSync("out/aur/PKGBUILD", `# Maintainer: Automatio <support@automatio.ai>
pkgname=automatio-desktop-bin
pkgver=${version}
pkgrel=1
pkgdesc="AI agent for automation, coding and research, in a window of its own (needs an Automatio account)"
arch=('x86_64' 'aarch64')
url="${site}"
license=('LicenseRef-Automatio')
depends=('webkit2gtk-4.1' 'gtk3' 'libayatana-appindicator')
provides=('automatio-desktop')
conflicts=('automatio-desktop')
options=('!strip')
source=("LICENSE-$pkgver.txt::https://raw.githubusercontent.com/automatio-co/automatio-desktop/v$pkgver/LICENSE.txt")
source_x86_64=("${debX.url.replaceAll(version, "$pkgver")}")
source_aarch64=("${debArm.url.replaceAll(version, "$pkgver")}")
sha256sums=('${licenceSha}')
sha256sums_x86_64=('${debX.sha}')
sha256sums_aarch64=('${debArm.sha}')

package() {
  tar -xf data.tar.* -C "$pkgdir"
  install -Dm644 "LICENSE-$pkgver.txt" "$pkgdir/usr/share/licenses/$pkgname/LICENSE"
}
`);
