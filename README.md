# Grok Bot link launcher

Publish the repository root with GitHub Pages. In Discord, use the HTTPS page URL as a masked link, replacing the placeholders with your own values.

```text
[Open Events](https://<owner>.github.io/<repo>/?id=<agent-uuid>&name=Events)
```

The page tries to open Grok Bot immediately and keeps a retry button visible. The app must be installed. Invalid links show usage instructions.

- Omit `type` or use `type=agent` for a hexadecimal UUID in 8-4-4-4-12 format.
- Use `?type=settings&id=<section>` for 1–64 ASCII letters, digits or hyphens.
- Use `?type=vault&id=<digits>` for 1–32 decimal digits.

Append `&name=Events` for an optional display label. URL-encode the label. Only the first 40 characters are shown. Keep secrets out of shared URLs.

Run `node --test` with Node.js 20 or newer. No install or build step is required.
