# Grok Bot link launcher

Publish the repository root with GitHub Pages. In Discord, use the HTTPS page URL as a masked link, replacing the placeholders with your own values.

```text
[Open Events](https://<owner>.github.io/<repo>/?id=<agent-uuid>&name=Events)
```

The page tries to open the selected app immediately and keeps a retry button visible. The app must be installed. Invalid links show usage instructions.

- Omit `type` or use `type=agent` for a hexadecimal UUID in 8-4-4-4-12 format.
- Use `?type=settings&id=<section>` for 1–64 ASCII letters, digits or hyphens.
- Use `?type=vault&id=<digits>` for 1–32 decimal digits.
- Use `?type=bitwarden` to open the Bitwarden app. Bitwarden does not open one specific vault item from this link, so search for the item after the app opens. Links with a `password` parameter are rejected.
- Use `?type=jump&host=<host>` for Jump Desktop with an IPv4 address or DNS hostname. The protocol defaults to `vnc` (port 5900). Both `rdp` and `fluid` default to port 3389. You can specify a port from 1 to 65535. Jump links with a `password` parameter are rejected.

```text
[Watch live in Jump](https://tkxsec.github.io/grokbot-open/?type=jump&host=100.82.110.74&protocol=vnc&port=5900)
```

Append `&name=Events` for an optional display label. URL-encode the label. Only the first 40 characters are shown. Keep secrets out of shared URLs.

Run `node --test` with Node.js 20 or newer. No install or build step is required.

```text
[Open OwnTracks in Bitwarden](https://tkxsec.github.io/grokbot-open/?type=bitwarden&name=OwnTracks)
```
