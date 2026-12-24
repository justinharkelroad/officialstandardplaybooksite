#!/usr/bin/env bash
# Proves every www address returns one 301 to the same address without www.
# The redirect is a Cloudflare dashboard rule, not code. See "www redirect" in README.md.
# /robots.txt is not checked: Cloudflare's managed robots.txt answers it before the rule's redirect.
# Usage: bash scripts/check-www-redirect.sh [domain]

set -uo pipefail

domain="${1:-standardplaybook.com}"

check() {
  local url="$1" want="$2" got
  got="$(curl -s -o /dev/null --max-time 20 -w '%{http_code} %{redirect_url}' "$url")"
  if [[ "$got" == "$want" ]]; then
    printf 'PASS %s -> %s\n' "$url" "$got"
  else
    printf 'FAIL %s\n     want: %s\n     got:  %s\n' "$url" "$want" "$got"
  fi
}

results="$(
  for path in \
    "/" \
    "/?utm_source=check" \
    "/8-week?utm_source=check&utm_campaign=a%20b" \
    "/aiinstall/prework/claude?a=1&b=2" \
    "/blog/old-post?ref=check" \
    "/THECHALLENGE" \
    "/api/call-schedule" \
    "/sitemap.xml" \
    "/justinandcorina/?walkthrough=1" \
    "/no-such-page?x=1"; do
    check "https://www.$domain$path" "301 https://$domain$path" &
  done
  # The address without www must keep serving the site, or the rule is looping.
  check "https://$domain/" "200 " &
  wait
)"

echo "$results"
passed="$(grep -c '^PASS' <<<"$results")"
failures="$(grep -c '^FAIL' <<<"$results")"
echo "$passed passed, $failures failed"
[[ "$passed" -eq 11 && "$failures" -eq 0 ]]
