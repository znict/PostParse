import { spawn } from "node:child_process";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";

const origin = process.env.TEST_ORIGIN || "http://localhost:3100";
const chrome =
  process.env.CHROME_PATH ||
  "C:/Program Files/Google/Chrome/Application/chrome.exe";
const profile = await mkdtemp(join(tmpdir(), "postparse-browser-"));
const artifacts = await mkdtemp(join(tmpdir(), "postparse-screenshots-"));
const child = spawn(
  chrome,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "about:blank",
  ],
  { stdio: ["ignore", "ignore", "pipe"] },
);
let ws;
const pending = new Map();
let sequence = 0;
const errors = [];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
try {
  const endpoint = await new Promise((resolve, reject) => {
    let text = "";
    const timer = setTimeout(
      () => reject(new Error("Chrome startup timed out")),
      20000,
    );
    child.once("error", reject);
    child.stderr.on("data", (data) => {
      text += data.toString();
      const match = /DevTools listening on (ws:\/\/[^\s]+)/.exec(text);
      if (match) {
        clearTimeout(timer);
        resolve(match[1]);
      }
    });
  });
  ws = new WebSocket(endpoint);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const item = pending.get(message.id);
      if (item) {
        pending.delete(message.id);
        if (message.error) item.reject(new Error(message.error.message));
        else item.resolve(message.result);
      }
    } else if (message.method === "Runtime.exceptionThrown")
      errors.push(message.params.exceptionDetails.text);
    else if (
      message.method === "Log.entryAdded" &&
      message.params.entry.level === "error"
    ) {
      const entry = message.params.entry;
      const text = `${entry.text} ${entry.url || ""}`;
      const expectedAuthChallenge =
        /401 \(Unauthorized\)/.test(text) &&
        /\/api\/(usage|stripe\/checkout)/.test(text);
      if (!expectedAuthChallenge) errors.push(text);
    } else if (
      message.method === "Runtime.consoleAPICalled" &&
      message.params.type === "error"
    )
      errors.push("Browser console.error");
  };
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const id = ++sequence;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`CDP timeout: ${method}`));
      }, 20000);
      pending.set(id, {
        resolve: (r) => {
          clearTimeout(timer);
          resolve(r);
        },
        reject: (e) => {
          clearTimeout(timer);
          reject(e);
        },
      });
      ws.send(
        JSON.stringify({
          id,
          method,
          params,
          ...(sessionId ? { sessionId } : {}),
        }),
      );
    });
  const { targetId } = await send("Target.createTarget", {
    url: "about:blank",
  });
  const { sessionId } = await send("Target.attachToTarget", {
    targetId,
    flatten: true,
  });
  const cdp = (method, params) => send(method, params, sessionId);
  await cdp("Page.enable");
  await cdp("Runtime.enable");
  await cdp("Log.enable");
  await cdp("Network.enable");
  const evaluate = async (expression) => {
    const result = await cdp("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  };
  const until = async (expression) => {
    for (let i = 0; i < 100; i++) {
      if (await evaluate(expression)) return;
      await wait(100);
    }
    throw new Error(`Browser assertion timed out: ${expression}`);
  };
  const navigate = async (path) => {
    await cdp("Page.navigate", { url: origin + path });
    await until(
      `document.readyState === 'complete' && !!document.querySelector('header')`,
    );
    await wait(150);
  };
  const clickText = async (text) => {
    const point = await evaluate(
      `(() => { const el = [...document.querySelectorAll('button,a')].find(e => e.textContent.trim() === ${JSON.stringify(text)}); if(!el) return null; el.scrollIntoView({block:'center',behavior:'instant'}); const r=el.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`,
    );
    assert.ok(point, `Control missing: ${text}`);
    await cdp("Input.dispatchMouseEvent", {
      type: "mousePressed",
      button: "left",
      clickCount: 1,
      ...point,
    });
    await cdp("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      button: "left",
      clickCount: 1,
      ...point,
    });
  };
  const screenshots = [];
  async function responsive(path, name) {
    await navigate(path);
    for (const width of [375, 768, 1280]) {
      await cdp("Emulation.setDeviceMetricsOverride", {
        width,
        height: 900,
        deviceScaleFactor: 1,
        mobile: false,
      });
      await wait(150);
      const size = await evaluate(
        `({width:innerWidth,scroll:document.documentElement.scrollWidth})`,
      );
      assert.ok(
        size.scroll <= size.width,
        `${path} overflows at ${width}: ${size.scroll}`,
      );
      const screenshot = await cdp("Page.captureScreenshot", {
        format: "png",
        captureBeyondViewport: false,
      });
      const file = join(artifacts, `${name}-${width}.png`);
      await writeFile(file, Buffer.from(screenshot.data, "base64"));
      screenshots.push(file);
    }
  }
  await responsive("/", "landing");
  await responsive("/pricing", "pricing");
  await clickText("Upgrade to Pro");
  await until(`location.pathname === '/signin'`);
  assert.equal(
    await evaluate(`new URLSearchParams(location.search).get('next')`),
    "/pricing",
  );
  await navigate("/app/scan");
  await until(`location.pathname === '/signin'`);
  assert.equal(
    await evaluate(`new URLSearchParams(location.search).get('next')`),
    "/app/scan",
  );
  await responsive("/signin", "signin");
  assert.equal(
    await evaluate(
      `document.body.innerText.includes('Continue with Google')`,
    ),
    false,
    "Google button must be hidden when OAuth env vars are absent",
  );
  const envelope = await evaluate(
    `(async () => { const res = await fetch('/api/usage'); const body = await res.json(); return { status: res.status, code: body.error && body.error.code, requestId: body.error && body.error.requestId, header: res.headers.get('x-request-id') }; })()`,
  );
  assert.equal(envelope.status, 401);
  assert.equal(envelope.code, "UNAUTHENTICATED");
  assert.ok(envelope.requestId, "Error body carries a request ID");
  assert.equal(envelope.requestId, envelope.header);
  await navigate("/");
  await until(`!!navigator.serviceWorker.controller`);
  const cachesList = await evaluate(
    `(async () => {const c=await caches.open('postparse-v1');return (await c.keys()).map(r=>new URL(r.url).pathname).sort();})()`,
  );
  assert.deepEqual(cachesList, [
    "/icons/postparse-192.png",
    "/icons/postparse-512.png",
    "/offline.html",
  ]);
  const installability = await cdp("Page.getInstallabilityErrors");
  assert.deepEqual(installability.installabilityErrors, []);
  await evaluate(
    `(() => { window.postparsePromptCalled = false; const event = new Event('beforeinstallprompt',{cancelable:true}); event.prompt = async () => { window.postparsePromptCalled = true; }; event.userChoice = Promise.resolve({outcome:'dismissed'}); window.dispatchEvent(event); })()`,
  );
  await until(`document.body.innerText.includes('Install PostParse')`);
  await clickText("Install PostParse");
  await until(`localStorage.getItem('postparse_install_dismissed') === 'true'`);
  assert.equal(await evaluate("window.postparsePromptCalled"), true);
  const workers = await send("Target.getTargets");
  const worker = workers.targetInfos.find(
    (t) => t.type === "service_worker" && t.url.startsWith(origin),
  );
  assert.ok(worker, "Service worker target exists");
  const { sessionId: workerSession } = await send("Target.attachToTarget", {
    targetId: worker.targetId,
    flatten: true,
  });
  await send("Network.enable", {}, workerSession);
  await send(
    "Network.emulateNetworkConditions",
    { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 },
    workerSession,
  );
  await cdp("Network.emulateNetworkConditions", {
    offline: true,
    latency: 0,
    downloadThroughput: 0,
    uploadThroughput: 0,
  });
  await cdp("Page.navigate", { url: origin + "/pricing" });
  await until(`document.body.innerText.toLowerCase().includes('offline')`);
  await cdp("Network.emulateNetworkConditions", {
    offline: false,
    latency: 0,
    downloadThroughput: -1,
    uploadThroughput: -1,
  });
  await send(
    "Network.emulateNetworkConditions",
    {
      offline: false,
      latency: 0,
      downloadThroughput: -1,
      uploadThroughput: -1,
    },
    workerSession,
  );
  await navigate("/app");
  await until(`location.pathname === '/signin'`);
  assert.deepEqual(errors, []);
  process.stdout.write(
    JSON.stringify(
      {
        passed: true,
        widths: [375, 768, 1280],
        screenshots,
        installabilityErrors: installability.installabilityErrors,
        consoleErrors: errors,
      },
      null,
      2,
    ) + "\n",
  );
  await send("Browser.close");
} finally {
  ws?.close();
  if (child.exitCode === null) child.kill();
  await rm(profile, {
    recursive: true,
    force: true,
    maxRetries: 5,
    retryDelay: 200,
  }).catch(() => {});
}
