#!/usr/bin/env bash
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
WORKSPACE="$(cd "$HERE/.." && pwd)"

PRODUCTS=(
  "payment-gateway|Payment Gateway|$WORKSPACE/Payment-Gateway-Api-Documentation"
  "vtpe|VTPE|$WORKSPACE/VTPE-Api-Documentation"
  "dynamic-qr|Dynamic QR|$WORKSPACE/Dynamic-QR-Code-Api-Documentation"
  "connected-accounts|Connected Accounts|$WORKSPACE/Connected-Account-Api-Documentation"
)

for entry in "${PRODUCTS[@]}"; do
  IFS='|' read -r slug label src <<< "$entry"
  rm -rf "$HERE/$slug"
  mkdir -p "$HERE/$slug"
  tar -C "$src" --exclude=.git --exclude=logo --exclude=docs.json --exclude=favicon.svg -cf - . | tar -C "$HERE/$slug" -xf -
  find "$HERE/$slug" -name '*.mdx' -exec sed -i -E "s#\]\(/#](/$slug/#g; s#href=\"/#href=\"/$slug/#g" {} +
done

python3 -I - "$HERE" "$WORKSPACE" <<'PY'
import json, sys, os
here, workspace = sys.argv[1], sys.argv[2]
products = [
  ("payment-gateway", "Payment Gateway", "Payment-Gateway-Api-Documentation"),
  ("vtpe", "VTPE", "VTPE-Api-Documentation"),
  ("dynamic-qr", "Dynamic QR", "Dynamic-QR-Code-Api-Documentation"),
  ("connected-accounts", "Connected Accounts", "Connected-Account-Api-Documentation"),
]
icons = {"payment-gateway": "credit-card", "vtpe": "store", "dynamic-qr": "qrcode", "connected-accounts": "users"}

def group_label(tab, group):
  if tab == "Documentation":
    return group
  if tab == "Errors":
    return "Errors"
  return f'{tab.replace("API Reference", "API")} · {group}'

dropdowns = []
for slug, label, folder in products:
    cfg = json.load(open(os.path.join(workspace, folder, "docs.json"), encoding="utf-8"))
    groups = []
    for tab in cfg["navigation"]["tabs"]:
        for group in tab["groups"]:
            groups.append({
                "group": group_label(tab["tab"], group["group"]),
                "pages": [f'{slug}/{page}' for page in group["pages"]],
            })
    dropdowns.append({"dropdown": label, "icon": icons[slug], "groups": groups})
root = {
  "theme": "mint",
  "name": "Mizaniya Pay Developer Docs",
  "description": "All Mizaniya Pay integration documentation in one place.",
  "colors": {"primary": "#2f769d", "light": "#2f769d", "dark": "#2f769d"},
  "logo": {"light": "/logo/logomizaniya.png", "dark": "/logo/logomizaniya.png"},
  "favicon": "/favicon.svg",
  "api": {
    "playground": {"display": "interactive", "proxy": False},
    "mdx": {"server": "https://api-dev.mizaniyapay.dz", "auth": {"method": "key", "name": "x-api-key"}}
  },
  "navbar": {
    "links": [{"label": "Contact", "href": "mailto:contact@mizaniyapay.com"}],
    "primary": {"type": "button", "label": "Partner Portal", "href": "https://partner.mizaniyapay.dz/"},
  },
  "navigation": {"dropdowns": [{"dropdown": "Overview", "icon": "house", "groups": [{"group": "Start", "pages": ["index", "base-urls"]}]}] + dropdowns},
}
json.dump(root, open(os.path.join(here, "docs.json"), "w", encoding="utf-8"), indent=2, ensure_ascii=False)
open(os.path.join(here, "docs.json"), "a").write("\n")
print("docs.json written with", len(dropdowns), "products")
PY
