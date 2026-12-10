import { auth } from "@/lib/auth/server";
import { ensureAdminProfile } from "@/lib/auth/access";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return Response.json({ error: "Oturum gerekli." }, { status: 401 });
  }
  await ensureAdminProfile(session.user);

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const decision = body?.decision;
  if (decision !== "approve" && decision !== "reject") {
    return Response.json({ error: "Geçersiz işlem." }, { status: 400 });
  }

  try {
    const result = await pool.query(
      "select id, transaction_type, status, description from transactions where id = $1 limit 1",
      [id]
    );
    const transaction = result.rows[0];
    if (!transaction || transaction.transaction_type !== "deposit" ||
        !String(transaction.description || "").startsWith("TEST CALLBACK")) {
      return Response.json({ error: "Bu test callback işlemi için geçerli değil." }, { status: 404 });
    }

    // Deliberately simulate a failing external callback. Keep the test record pending.
    console.error("ARTUKPAY_TEST_CALLBACK_FAILURE", {
      transactionId: id,
      decision,
      reason: "Simulated callback endpoint failure",
    });
    return Response.json(
      { error: "Callback hatası: Harici bildirim adresinden başarısız yanıt alındı. Test kaydı beklemede bırakıldı." },
      { status: 502 }
    );
  } catch (error) {
    console.error("Transaction callback test failed", error);
    return Response.json({ error: "Callback hatası: İşlem tamamlanamadı." }, { status: 502 });
  }
}
