export interface OrderRecord {
  id: string | number;
  status: string | null;
  created_at: string;
  items: unknown;
}

function getOrderItemSummary(items: unknown) {
  if (!Array.isArray(items)) {
    return "Order items";
  }

  const names = items
    .map((item: unknown) => {
      if (typeof item === "string") return item;
      if (!item || typeof item !== "object") return null;

      const record = item as Record<string, unknown>;
      const phone =
        record.phone && typeof record.phone === "object"
          ? (record.phone as Record<string, unknown>)
          : null;
      const name =
        record.name ??
        record.phone_name ??
        record.product_name ??
        phone?.name;
      const quantity = record.quantity;

      if (typeof name !== "string") return null;
      return typeof quantity === "number" && quantity > 1
        ? `${name} × ${quantity}`
        : name;
    })
    .filter((name): name is string => name !== null);

  if (names.length === 0) {
    return `${items.length} ${items.length === 1 ? "item" : "items"}`;
  }

  const visibleNames = names.slice(0, 2).join(", ");
  return names.length > 2
    ? `${visibleNames} + ${names.length - 2} more`
    : visibleNames;
}

function getOrderReference(id: string | number) {
  return `PH-${String(id).replace(/-/g, "").slice(0, 12).toUpperCase()}`;
}

function getStatusClasses(status: string) {
  switch (status.toLowerCase()) {
    case "pending":
      return "bg-amber-100 text-amber-800";
    case "processing":
      return "bg-blue-100 text-blue-800";
    case "shipped":
      return "bg-violet-100 text-violet-800";
    case "delivered":
      return "bg-green-100 text-green-800";
    case "cancelled":
      return "bg-red-100 text-red-800";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

export default function OrderTable({ orders }: { orders: OrderRecord[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th scope="col" className="px-6 py-3 font-semibold">
              Order
            </th>
            <th scope="col" className="px-6 py-3 font-semibold">
              Placed
            </th>
            <th scope="col" className="px-6 py-3 font-semibold">
              Items
            </th>
            <th scope="col" className="px-6 py-3 font-semibold">
              Status
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {orders.map((order) => {
            const status = order.status || "Unknown";
            const reference = getOrderReference(order.id);
            return (
              <tr key={order.id}>
                <td className="px-6 py-4 font-medium text-slate-900">
                  {reference}
                </td>
                <td className="px-6 py-4 text-slate-600">
                  {new Date(order.created_at).toLocaleString()}
                </td>
                <td className="max-w-sm px-6 py-4 text-slate-600">
                  {getOrderItemSummary(order.items)}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusClasses(status)}`}
                  >
                    {status.replace(/[_-]/g, " ")}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
