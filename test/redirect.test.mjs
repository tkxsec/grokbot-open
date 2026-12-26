import test from "node:test";
import assert from "node:assert/strict";
import parseRedirect from "../redirect.js";

const uuid = "abcdef01-2345-4678-9abc-def012345678";

test("agent is the default and accepts mixed-case hex", () => {
  for (const id of [uuid, uuid.toUpperCase()]) {
    for (const type of ["", "&type=agent"]) {
      assert.deepEqual(parseRedirect(`?id=${id}${type}`), {
        deepLink: `grokbot://app/v1/agent?id=${id}`, name: "",
      });
    }
  }
});

test("settings and vault preserve IDs up to their limits", () => {
  for (const [type, id] of [["settings", "A-9"], ["settings", "a".repeat(64)],
                            ["vault", "0"], ["vault", "01".repeat(16)]]) {
    assert.equal(parseRedirect(`?type=${type}&id=${id}`).deepLink,
                 `grokbot://app/v1/${type}?id=${id}`);
  }
});

test("name is plain label data, trimmed and stripped of control characters", () => {
  assert.deepEqual(parseRedirect("?type=vault&id=0&name=+%3Cb%3EHi%0A%00%3C%2Fb%3E+"), {
    deepLink: "grokbot://app/v1/vault?id=0", name: "<b>Hi</b>",
  });
  assert.equal(parseRedirect("?id=" + uuid + "&name=" + "🌙".repeat(41)).name, "🌙".repeat(40));
});

test("rejects missing, malformed and oversized IDs and unsupported types", () => {
  for (const query of [
    "", "?name=Events", "?id=", "?id=abc", "?id=" + uuid.slice(1),
    "?id=" + uuid.replace("a", "g"), "?id=" + uuid.replace("-", ""),
    "?id=" + uuid + "&type=unknown", "?id=" + uuid + "&type=",
    "?type=constructor&id=1", "?type=__proto__&id=1",
    "?type=settings&id=a_b", "?type=settings&id=" + "a".repeat(65),
    "?type=vault&id=-1", "?type=vault&id=" + "1".repeat(33),
  ]) assert.equal(parseRedirect(query), null, query);
});

test("rejects scheme and query injection in IDs and types", () => {
  for (const input of ["javascript:alert(1)", "https://example.org", "1&next=x", "1#x", "1\n"]) {
    const value = encodeURIComponent(input);
    for (const type of ["agent", "settings", "vault"]) {
      assert.equal(parseRedirect(`?type=${type}&id=${value}`), null);
    }
    assert.equal(parseRedirect(`?type=${value}&id=${uuid}`), null);
  }
});

test("Jump builds links with protocol defaults, custom ports and sanitized labels", () => {
  for (const [host, options, protocol, port] of [
    ["100.82.110.74", "", "vnc", 5900],
    ["100.82.110.74", "&protocol=vnc&port=5900", "vnc", 5900],
    ["PC-2.example.org", "&protocol=rdp", "rdp", 3389],
    ["workstation", "&protocol=fluid", "fluid", 3389],
    ["localhost", "&port=1", "vnc", 1],
    ["255.0.1.2", "&protocol=rdp&port=65535", "rdp", 65535],
  ]) {
    assert.deepEqual(parseRedirect(`?type=jump&host=${host}${options}&name=+Live%0A&extra=x`), {
      deepLink: `jump://?host=${host}&protocol=${protocol}&port=${port}`, name: "Live",
    });
  }
});

test("Jump rejects missing hosts, malformed addresses and injection", () => {
  assert.equal(parseRedirect("?type=jump"), null);
  for (const host of ["", "256.1.2.3", "127.1", "01.2.3.4", "::1", "bad_host",
    "-pc", "pc-", "pc..org", "a".repeat(64), "https://pc", "pc/path", "me@pc",
    "pc:5900", "pc?port=1", "pc&password=x", "pc#x", "pc\n", "pc x"]) {
    assert.equal(parseRedirect("?type=jump&host=" + encodeURIComponent(host)), null, host);
  }
});

test("Jump rejects invalid protocols, ports and password parameters", () => {
  for (const option of [
    "protocol=", "protocol=ssh", "protocol=VNC", "protocol=vnc%26password=x",
    "port=", "port=0", "port=-1", "port=65536", "port=1.5", "port=1e2",
    "port=+1", "port=5900%26password=x", "password=", "password=x", "Pass%77ord=x",
  ]) assert.equal(parseRedirect("?type=jump&host=pc&" + option), null, option);
});

test("Bitwarden opens the app and keeps a sanitized label", () => {
  assert.deepEqual(parseRedirect("?type=bitwarden"), {
    deepLink: "bitwarden://", name: "",
  });
  assert.deepEqual(parseRedirect("?type=bitwarden&name=+OwnTracks%0A&extra=x"), {
    deepLink: "bitwarden://", name: "OwnTracks",
  });
});

test("Bitwarden rejects password parameters", () => {
  for (const option of ["password=", "password=x", "Pass%77ord=x"]) {
    assert.equal(parseRedirect("?type=bitwarden&" + option), null, option);
  }
});
