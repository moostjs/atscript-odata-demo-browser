// The page talks OData v4 to the service itself. Atscript UI's tables and forms get their clients from this factory:
// the URL /odata/roastery/<EntitySet> names an entity set (/odata/roastery/<View>, a view of one), and the calls go to
// baseUrl. Calls made together go out together, as one $batch. In code, odata.client(type) and odata.urlOf(type) give
// a generated type's client and URL. https://odata.atscript.dev/guide/browser-client#typed-clients
import "./model/roastery.ui.as"; // the app's annotate blocks, before the types are used
import { createODataClientFactory } from "@atscript/odata-client";
import { setDefaultClientFactory } from "@atscript/ui";

import * as roastery from "./generated/roastery.as";
import { model } from "./generated/roastery.model.gen";
import { serviceFetch } from "./lib/service";
import { CoffeeRow } from "./model/coffee-row.as";

export const odata = createODataClientFactory({
  services: [{ baseUrl: "/odata/v4/roastery", model, types: roastery, fetch: serviceFetch }],
});
setDefaultClientFactory(odata);

// Sold on Coffees (src/model/coffee-row.as), which the service doesn't have: the kg of the coffee in the orders that
// weren't cancelled, one aggregate() on OrderItems per page of rows. The Moost app fills it in its controller.
// https://odata.atscript.dev/guide/browser-client#computed-columns
odata.computeHost(CoffeeRow, async (rows, ctx) => {
  if (!ctx.fields.has("soldKg") || rows.length === 0) return;
  const sold = await odata.client(roastery.OrderItem).aggregate({
    filter: { coffee_ID: { $in: rows.map((row) => row.ID!) }, order: { $some: { status_code: { $ne: "X" } } } },
    controls: { $groupBy: ["coffee_ID"], $select: ["coffee_ID", { $fn: "sum", $field: "quantityKg", $as: "kg" }] },
  });
  const kg = new Map(sold.map((group) => [group.coffee_ID, Number(group.kg)]));
  for (const row of rows) row.soldKg = kg.get(row.ID!) ?? 0;
});
