// Scramjet service worker, served alongside index.svg from the same origin.
// Relative import so it resolves under any branch/commit path on the CDN.
importScripts(new URL("./scram/scramjet.all.js", self.location.href).href);

const { ScramjetServiceWorker } = $scramjetLoadWorker();
const scramjet = new ScramjetServiceWorker();

// Scramjet waits for the page to confirm each cookie a script or image sets
// (once per character of the header, because of a loop bug). A page can't
// receive messages until it has finished parsing, so a blocking <script> that
// sets a cookie (Wikipedia's does) hung the page forever. The cookie is already
// saved here, so send the message but don't wait for the reply.
const dispatch = scramjet.dispatch.bind(scramjet);
scramjet.dispatch = (client, message) => {
	dispatch(client, message).catch(() => {});
	return Promise.resolve();
};

// Every SVG link (@main, @latest, tags, backups) shares the cdn.jsdelivr.net
// origin, and Scramjet keeps ONE config in IndexedDB per origin. Opening a
// different link overwrote it with that link's /…@ref/scramjet/ prefix, so this
// worker cut URLs at the wrong place ("amjet/https://… cannot be parsed").
// Always force the prefix and file paths back to this worker's own directory.
// (Scramjet's global config is this same object, so fixing it in place works.)
const ownBase = new URL("./", self.location.href).pathname;
function pinConfig(cfg) {
	if (!cfg) return;
	cfg.prefix = ownBase + "scramjet/";
	cfg.files = cfg.files || {};
	cfg.files.wasm = ownBase + "scram/scramjet.wasm.wasm";
	cfg.files.all = ownBase + "scram/scramjet.all.js";
	cfg.files.sync = ownBase + "scram/scramjet.sync.js";
}

async function handleRequest(event) {
	await scramjet.loadConfig();
	pinConfig(scramjet.config);
	if (scramjet.route(event)) {
		return scramjet.fetch(event);
	}
	return fetch(event.request);
}

self.addEventListener("fetch", (event) => {
	event.respondWith(handleRequest(event));
});
