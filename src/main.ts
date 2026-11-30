// The OData client factory first (it imports the annotate blocks before any screen uses a type), then styles,
// the router and the app.
import { odata } from "./odata";
import "@unocss/reset/tailwind.css";
import "@fontsource-variable/inter";
import "virtual:uno.css";
import "./styles/app.css";
import { createApp } from "vue";
import { createRouter, createWebHistory } from "vue-router";

import App from "./App.vue";
import { service } from "./lib/service";
import { routes } from "./routes";

// Read the live $metadata before the first screen renders: the generated types follow the running service.
// If it cannot be read, App.vue says the service is not answering. https://odata.atscript.dev/guide/live-metadata
await odata.connect().catch(() => (service.down = true));
createApp(App).use(createRouter({ history: createWebHistory(), routes })).mount("#app");
