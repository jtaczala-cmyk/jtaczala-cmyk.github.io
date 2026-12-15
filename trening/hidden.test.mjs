import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const chrome = ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(existsSync);

function serve() {
  const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png" };
  return new Promise(function (resolve) {
    const server = createServer(function (req, res) {
      const url = new URL(req.url, "http://127.0.0.1");
      let rel = decodeURIComponent(url.pathname);
      if (rel.endsWith("/")) rel += "index.html";
      const file = join(root, rel);
      try {
        const body = readFileSync(file);
        res.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream" });
        res.end(body);
      } catch (e) {
        res.writeHead(404);
        res.end();
      }
    });
    server.listen(0, "127.0.0.1", function () { resolve(server); });
  });
}

function launch() {
  return new Promise(function (resolve, reject) {
    const proc = spawn(chrome, ["--headless=new", "--no-sandbox", "--disable-gpu", "--remote-debugging-port=0", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
    let buf = "";
    const timer = setTimeout(function () { proc.kill(); reject(new Error("chrome did not open a debugging port")); }, 8000);
    proc.stderr.on("data", function (chunk) {
      buf += chunk.toString();
      const match = buf.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//);
      if (!match) return;
      clearTimeout(timer);
      resolve({ proc: proc, port: match[1] });
    });
  });
}

async function evaluate(port, pageUrl, expression) {
  const created = await fetch("http://127.0.0.1:" + port + "/json/new?" + encodeURIComponent(pageUrl), { method: "PUT" });
  const page = await created.json();
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(function (resolve) { ws.addEventListener("open", resolve); });
  let id = 0;
  function send(method, params) {
    const msgId = ++id;
    return new Promise(function (resolve) {
      function onMessage(event) {
        const data = JSON.parse(event.data);
        if (data.id !== msgId) return;
        ws.removeEventListener("message", onMessage);
        resolve(data.result);
      }
      ws.addEventListener("message", onMessage);
      ws.send(JSON.stringify({ id: msgId, method: method, params: params || {} }));
    });
  }
  await send("Page.enable");
  const loaded = new Promise(function (resolve) {
    function onMessage(event) {
      const data = JSON.parse(event.data);
      if (data.method === "Page.loadEventFired") {
        ws.removeEventListener("message", onMessage);
        resolve();
      }
    }
    ws.addEventListener("message", onMessage);
  });
  await send("Page.navigate", { url: pageUrl });
  await loaded;
  const result = await send("Runtime.evaluate", { expression: expression, returnByValue: true });
  ws.close();
  await fetch("http://127.0.0.1:" + port + "/json/close/" + page.id);
  if (!result || !result.result || result.result.value == null) {
    throw new Error("page evaluation failed: " + JSON.stringify(result));
  }
  return result.result.value;
}

test("hidden end-screen buttons are not visible", async function () {
  assert.ok(chrome, "a Chrome binary is required to check computed visibility");
  const css = readFileSync(join(root, "trening/trening.css"), "utf8");
  assert.match(css, /\.boss\[hidden\],\s*\.next\[hidden\]\s*\{\s*display:\s*none;\s*\}/);
  const server = await serve();
  const browser = await launch();
  try {
    const port = server.address().port;
    const value = await evaluate(browser.port, "http://127.0.0.1:" + port + "/trening/pl/", [
      "(function () {",
      "  var end = document.getElementById('endCard');",
      "  end.hidden = false;",
      "  function box(id) {",
      "    var el = document.getElementById(id);",
      "    var style = getComputedStyle(el);",
      "    var rect = el.getBoundingClientRect();",
      "    return { display: style.display, hidden: el.hidden, w: rect.width, h: rect.height };",
      "  }",
      "  var pass = box('passBtn');",
      "  document.getElementById('between').hidden = false;",
      "  document.getElementById('nextBtn').hidden = true;",
      "  var next = box('nextBtn');",
      "  document.getElementById('endBoss').hidden = true;",
      "  document.getElementById('passBtn').hidden = false;",
      "  return { pass: pass, next: next, boss: box('endBoss'), shown: box('passBtn') };",
      "})()"
    ].join("\n"));
    assert.equal(value.pass.hidden, true);
    assert.equal(value.pass.display, "none");
    assert.equal(value.pass.w, 0);
    assert.equal(value.pass.h, 0);
    assert.equal(value.next.display, "none");
    assert.equal(value.next.w, 0);
    assert.equal(value.boss.display, "none");
    assert.equal(value.boss.w, 0);
    assert.equal(value.shown.display, "flex");
    assert.ok(value.shown.w > 0);
  } finally {
    browser.proc.kill();
    await new Promise(function (resolve) { server.close(resolve); });
  }
});
