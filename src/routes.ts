// The screens. A list screen is one component, configured per entity set.
import type { TAtscriptAnnotatedType, TAtscriptDataType } from "@atscript/typescript/utils";
import type { LocalRowAction, RowActionsConfig } from "@atscript/vue-table";
import type { RouteRecordRaw } from "vue-router";

import * as roastery from "./generated/roastery.as";
import { ops } from "./generated/roastery.model.gen";
import { openDialog } from "./lib/dialog";
import { toast } from "./lib/toasts";
import { odata } from "./odata";
import ListScreen from "./screens/ListScreen.vue";
import OrderScreen from "./screens/OrderScreen.vue";
import OverviewScreen from "./screens/OverviewScreen.vue";

/** A field of the records of type T. */
type Field<T extends TAtscriptAnnotatedType> = keyof TAtscriptDataType<T> & string;

export interface ListConfig<T extends TAtscriptAnnotatedType = TAtscriptAnnotatedType> {
  path: string;
  /** The entity set's type: its URL, and the fields below are its own. */
  type: T;
  title: string;
  lead: string;
  /** One record, in a sentence: "coffee". */
  item: string;
  /** The field that names a record in the side sheet. */
  name: Field<T>;
  /** Columns shown at first (the rest are in Columns), and the filters shown at first. */
  columns: Field<T>[];
  filters: Field<T>[];
  /** A record opens on its own page (`<path>/:id`) instead of the side sheet. */
  page?: boolean;
  /** The rows' menu: the service's actions, and our own after them (`extra`). */
  rowActions?: RowActionsConfig;
  /** The coffee bag's art beside the sheet's title (components/LabelArt.vue). */
  art?: boolean;
}

/** A list screen, its field names checked against its type. */
const list = <T extends TAtscriptAnnotatedType>(config: ListConfig<T>) => config;

/** "Receive beans…" on a coffee: an `extra` row action over the service's unbound action receiveBeans, its
 *  parameters in a dialog (a message the service puts on a parameter lands on its field).
 *  https://odata.atscript.dev/guide/operations#calling-an-operation */
const receiveBeans: LocalRowAction = {
  name: "receiveBeans",
  label: "Receive beans…",
  onInvoke: (row) =>
    openDialog({
      title: `Receive beans · ${row.name}`,
      submitText: "Receive",
      type: roastery.receiveBeansParams,
      data: { coffee: Number(row.ID) },
      async submit(params) {
        toast("good", "Receive beans", (await odata.call(ops.receiveBeans, { params })).message);
      },
    }),
};

const coffees = list({
  path: "/coffees",
  type: roastery.Coffee,
  title: "Coffees",
  lead: "Green-coffee lots on sale to cafés, by the kilo.",
  item: "coffee",
  name: "name",
  columns: ["ID", "origin_code", "process_code", "roastLevel", "score", "price", "stockKg"],
  filters: ["origin_code", "process_code", "active"],
  art: true,
  rowActions: { extra: [receiveBeans] },
});

const orders = list({
  path: "/orders",
  type: roastery.Order,
  title: "Orders",
  lead: "Cafés' orders: confirm them, ship them, or cancel them.",
  item: "order",
  name: "ID",
  columns: ["ID", "status_code", "cafe_ID", "country_code", "orderDate", "deliveryDate", "total"],
  filters: ["status_code", "country_code", "cafe_ID", "orderDate"],
  page: true,
});

const cafes = list({
  path: "/cafes",
  type: roastery.Cafe,
  title: "Cafés",
  lead: "The cafés that order from the roastery.",
  item: "café",
  name: "name",
  columns: ["ID", "country_code", "city", "email"],
  filters: ["country_code", "city"],
});

export const nav = [{ path: "/", title: "Overview" }, coffees, orders, cafes];

export const routes: RouteRecordRaw[] = [
  { path: "/", name: "overview", component: OverviewScreen },
  { path: "/orders/:id", name: "order", component: OrderScreen, props: true },
  ...[coffees, orders, cafes].map((screen) => ({ path: `${screen.path}${screen.page ? "" : "/:id?"}`, name: screen.path.slice(1), component: ListScreen, props: { screen } })),
];
