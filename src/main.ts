// The OData client factory first: it imports the annotate blocks before any screen uses a type.
import { odata } from "./odata";
import "@unocss/reset/tailwind.css";
import "virtual:uno.css";
import "./styles/app.css";
import { createApp } from "vue";
import { createRouter, createWebHistory } from "vue-router";

import App from "./App.vue";
import { service } from "./lib/service";
import { routes } from "./routes";

// The shell shows at once; the first screen waits for the live $metadata, so the generated types follow the running
// service. If it cannot be read, App.vue says the service is not answering. https://odata.atscript.dev/guide/live-metadata
const connected = odata.connect().catch(() => (service.down = true));
const router = createRouter({ history: createWebHistory(), routes });
router.beforeEach(async () => void (await connected));
createApp(App).use(router).mount("#app");
