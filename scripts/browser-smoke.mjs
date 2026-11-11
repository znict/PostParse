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
    )
      errors.push(
        `${message.params.entry.text} ${message.params.entry.url || ""}`,
      );
    else if (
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
      if (name === "results") {
        await until(`!!document.querySelector('[role=tablist]')`);
        const fits = await evaluate(
          `(() => {const list=document.querySelector('[role=tablist]').getBoundingClientRect(); const panel=document.querySelector('[role=tabpanel]').getBoundingClientRect(); return [...document.querySelectorAll('[role=tab]')].every(t=>t.getBoundingClientRect().bottom<=list.bottom+1) && list.bottom<=panel.top;})()`,
        );
        assert.ok(fits, `Result tabs overlap at ${width}`);
        for (const tab of [
          "Deadlines",
          "Actions",
          "Suggested replies",
          "Summary",
        ])
          await clickText(tab);
      }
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
  await clickText("Preview Pro checkout");
  await until(`document.body.innerText.includes('not been charged')`);
  await navigate("/app/scan");
  await until(`location.pathname === '/signin'`);
  assert.equal(
    await evaluate(`new URLSearchParams(location.search).get('next')`),
    "/app/scan",
  );
  await responsive("/signin", "signin");
  await clickText("Continue with Google");
  await until(
    `document.body.innerText.includes('Google sign-in is not connected')`,
  );
  await clickText("Continue in demo mode");
  await until(`location.pathname === '/app'`);
  await responsive("/app", "dashboard-empty");
  assert.ok(
    await evaluate(`document.body.innerText.includes('A fresh start')`),
  );
  await responsive("/app/scan", "scan");
  await evaluate(
    `(() => { const input = document.querySelector('input[type=file]'); const transfer = new DataTransfer(); transfer.items.add(new File(['bad'], 'bad.txt', {type:'text/plain'})); input.files = transfer.files; input.dispatchEvent(new Event('change',{bubbles:true})); })()`,
  );
  await until(`document.body.innerText.includes('Choose a JPG')`);
  await evaluate(
    `(async () => { const bytes = await (await fetch('/icons/postparse-192.png')).arrayBuffer(); const transfer = new DataTransfer(); transfer.items.add(new File([bytes],'sample.png',{type:'image/png'})); const input = document.querySelector('input[type=file]'); input.files = transfer.files; input.dispatchEvent(new Event('change',{bubbles:true})); })()`,
  );
  await until(`document.body.innerText.includes('Check your document')`);
  await clickText("Decode it");
  await until(`document.body.innerText.includes('Demo progress · uploading')`);
  await clickText("Cancel");
  await until(
    `!![...document.querySelectorAll('button')].find(e=>e.textContent==='Decode it')`,
  );
  await clickText("Decode it");
  for (const stage of ["uploading", "reading", "decoding", "done"])
    await until(`document.body.innerText.includes('Demo progress · ${stage}')`);
  await until(`location.pathname === '/app/analysis/sample'`);
  await until(`document.body.innerText.includes('Your HOA is asking')`);
  await clickText("Deadlines");
  await until(`document.body.innerText.includes('22 days left')`);
  await clickText("Actions");
  await until(`document.body.innerText.includes('Ask for clarification')`);
  await clickText("Suggested replies");
  await until(`document.body.innerText.includes('Nothing is sent for you')`);
  await clickText("Copy draft");
  await until(
    `document.body.innerText.includes('clipboard') || document.body.innerText.includes('Copy is unavailable')`,
  );
  await clickText("Your dashboard");
  await until(
    `location.pathname === '/app' && document.body.innerText.includes('1 of 3')`,
  );
  assert.ok(
    await evaluate(`document.body.innerText.includes('Sample HOA letter')`),
  );
  await responsive("/app/analysis/sample", "results");
  await navigate("/app/analysis/missing");
  await until(`document.body.innerText.includes('couldn’t find')`);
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
  await cdp("Page.navigate", { url: origin + "/app" });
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
  await clickText("Sign out");
  await until(`location.pathname === '/signin'`);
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
