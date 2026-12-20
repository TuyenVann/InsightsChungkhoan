import { redirect } from "next/navigation";
import { getAdmin, getAdminContext } from "@/lib/container";
import { signupsToCsv } from "@/modules/signups/signup.csv";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getAdmin())) redirect("/");
  const { signups } = await getAdminContext();
  const body = signupsToCsv(await signups.list({}, 10_000));
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dang-ky-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
