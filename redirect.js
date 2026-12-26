"use strict";

function isJumpHost(host) {
  if (!host || host.length > 253) return false;
  const labels = host.split(".");
  if (/^[0-9.]+$/.test(host)) {
    return labels.length === 4 && labels.every(part =>
      /^(0|[1-9][0-9]{0,2})$/.test(part) && Number(part) <= 255);
  }
  return labels.every(part => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(part));
}

function jumpLink(params) {
  for (const key of params.keys()) {
    if (key.toLowerCase() === "password") return null;
  }
  const host = params.get("host");
  const protocol = params.get("protocol") ?? "vnc";
  const port = params.get("port") ?? (protocol === "vnc" ? "5900" : "3389");
  if (!isJumpHost(host) || !["vnc", "rdp", "fluid"].includes(protocol)) return null;
  if (!/^[0-9]+$/.test(port) || Number(port) < 1 || Number(port) > 65535) return null;

  return `jump://?host=${host}&protocol=${protocol}&port=${Number(port)}`;
}

function grokLink(params, type) {
  const id = params.get("id");
  const patterns = {
    agent: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    settings: /^[a-z0-9-]{1,64}$/i,
    vault: /^[0-9]{1,32}$/,
  };

  if (!id || !Object.hasOwn(patterns, type) || !patterns[type].test(id)) {
    return null;
  }

  return `grokbot://app/v1/${type}?id=${id}`;
}

function bitwardenLink(params) {
  for (const key of params.keys()) {
    if (key.toLowerCase() === "password") return null;
  }
  return "bitwarden://";
}

function parseRedirect(search) {
  const params = new URLSearchParams(search);
  const type = params.get("type") ?? "agent";
  const deepLink = type === "jump" ? jumpLink(params)
    : type === "bitwarden" ? bitwardenLink(params)
    : grokLink(params, type);
  if (!deepLink) return null;

  const label = (params.get("name") ?? "").replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, "").trim();
  return {
    deepLink,
    name: Array.from(label).slice(0, 40).join("").trimEnd(),
  };
}

if (typeof module !== "undefined") module.exports = parseRedirect;
