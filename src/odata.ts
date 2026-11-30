// The page talks OData v4 to the service itself. Atscript UI's tables and forms get their clients from this factory:
// the URL /odata/roastery/<EntitySet> names an entity set, and the calls go to baseUrl. Calls made together go out
// together, as one $batch. https://odata.atscript.dev/guide/browser-client
import "./model/roastery.ui.as"; // the app's annotate blocks, before the types are used
import type { AtscriptClientShape } from "@atscript/db-client";
import { createODataClientFactory } from "@atscript/odata-client";
import type { TAtscriptAnnotatedType } from "@atscript/typescript/utils";
import { getDefaultClientFactory, setDefaultClientFactory } from "@atscript/ui";

import * as roastery from "./generated/roastery.as";
import { model } from "./generated/roastery.model.gen";
import { serviceFetch } from "./lib/service";

export const odata = createODataClientFactory({
  services: [{ baseUrl: "/odata/v4/roastery", model, types: roastery, fetch: serviceFetch }],
});
setDefaultClientFactory(odata);

/** The URL Atscript UI is given for an entity set, from its type's @db.table: a name the factory answers, not a URL
 *  that is fetched. */
export const urlOf = (type: TAtscriptAnnotatedType) => `/odata/roastery/${type.metadata.get("db.table")}`;

/** An entity set's client, typed by its type: filters, fields, rows and aggregates are checked against it. */
export const client = <T extends TAtscriptAnnotatedType & AtscriptClientShape>(type: T) => getDefaultClientFactory()<T>(urlOf(type));
