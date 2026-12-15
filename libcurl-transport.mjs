// libcurl transport that waits for its WebAssembly to finish loading.
// The stock one throws "wasm not loaded yet" if a request arrives first,
// which shows up as Scramjet's error page on some loads.
import LibcurlClient from "./libcurl/index.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default class ReadyLibcurlClient extends LibcurlClient {
  init() {
    // bare-mux can call init() for several requests at once: share one.
    this.starting ??= (async () => {
      for (let tries = 0; ; tries++) {
        try {
          return await super.init();
        } catch (err) {
          if (!/wasm not loaded/.test(err?.message) || tries > 600) throw err;
          await sleep(25);
        }
      }
    })().catch((err) => { this.starting = null; throw err; });
    return this.starting;
  }
}
