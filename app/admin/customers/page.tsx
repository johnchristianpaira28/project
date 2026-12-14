import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const php = (n: number) =>
  "₱" + Number(n).toLocaleString("en-PH", { maximumFractionDigits: 0 });

const dateTime = (value: string | null) =>
  value
    ? new Date(value).toLocaleString("en-PH", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_customer_directory");
  const rows = (data ?? []).filter((customer: any) =>
    [customer.full_name, customer.email, customer.phone]
      .some((value) => String(value ?? "").toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <div>
      <div className="mb-5 flex justify-end">
        <form action="/admin/customers" className="w-full sm:w-[340px]">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search customer management..."
            className="h-[48px] w-full rounded-[7px] border border-[#dce1e7] bg-white px-4 text-[14px] outline-none focus:border-[#2f66e9]"
          />
        </form>
      </div>

      <div className="overflow-x-auto rounded-[8px] border border-[#dfe3e8] bg-white">
        <table className="w-full min-w-[1250px] text-left text-[14px]">
          <thead className="border-b border-[#dfe3e8] bg-[#fafbfc] text-[#172033]">
            <tr>
              {["Customer", "Email", "Contact Number", "Orders", "Reservations", "Latest Reservation", "Total order value", "Status"].map((heading) => (
                <th key={heading} className="px-5 py-[20px] font-bold">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e5e8ec]">
            {rows.map((customer: any) => (
              <tr key={customer.id} className="h-[72px]">
                <td className="px-5 py-4 font-semibold text-[#182235]">{customer.full_name || "Customer"}</td>
                <td className="px-5 py-4 text-[#515b68]">{customer.email || "—"}</td>
                <td className="px-5 py-4 text-[#515b68]">{customer.phone || "—"}</td>
                <td className="px-5 py-4 text-[#515b68]">{customer.orders_count ?? 0}</td>
                <td className="px-5 py-4 font-semibold text-[#2155d6]">{customer.reservations_count ?? 0}</td>
                <td className="px-5 py-4 text-[#515b68]">{dateTime(customer.latest_reservation_at)}</td>
                <td className="px-5 py-4 text-[#68717e]">{php(Number(customer.total_spent))}</td>
                <td className="px-5 py-4">
                  <span className={`inline-flex rounded-[6px] px-3 py-1.5 text-[12px] font-bold ${customer.is_active ? "bg-[#dff7ea] text-[#169754]" : "bg-slate-100 text-slate-500"}`}>
                    {customer.is_active ? "Active" : "Inactive"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {error && <p className="p-5 text-sm text-rose-700">Unable to load customer data: {error.message}</p>}
        {!error && !rows.length && <p className="p-8 text-center text-sm text-slate-500">No customers found.</p>}
      </div>
    </div>
  );
}
