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

async function handleRequest(event) {
	await scramjet.loadConfig();
	if (scramjet.route(event)) {
		return scramjet.fetch(event);
	}
	return fetch(event.request);
}

self.addEventListener("fetch", (event) => {
	event.respondWith(handleRequest(event));
});
