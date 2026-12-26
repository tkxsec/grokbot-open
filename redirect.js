"use strict";

function parseRedirect(search) {
  const params = new URLSearchParams(search);
  const type = params.get("type") ?? "agent";
  const id = params.get("id");
  const patterns = {
    agent: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    settings: /^[a-z0-9-]{1,64}$/i,
    vault: /^[0-9]{1,32}$/,
  };

  if (!id || !Object.hasOwn(patterns, type) || !patterns[type].test(id)) {
    return null;
  }

  const label = (params.get("name") ?? "").replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, "").trim();
  return {
    deepLink: `grokbot://app/v1/${type}?id=${id}`,
    name: Array.from(label).slice(0, 40).join("").trimEnd(),
  };
}

if (typeof module !== "undefined") module.exports = parseRedirect;
