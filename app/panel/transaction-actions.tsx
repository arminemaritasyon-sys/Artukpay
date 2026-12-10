"use client";

import { useState } from "react";

export default function TransactionActions({ id }: { id: string }) {
  const [busy, setBusy] = useState<"approve" | "reject" | null>(null);
  const [error, setError] = useState("");

  async function decide(decision: "approve" | "reject") {
    setBusy(decision);
    setError("");
    try {
      const response = await fetch(`/api/panel/transactions/${id}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(result.error || "Callback hatası");
        return;
      }
      setError("Beklenmeyen yanıt.");
    } catch {
      setError("Callback hatası: Sunucuya ulaşılamadı.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 7, minWidth: 190 }}>
      <button type="button" disabled={!!busy} onClick={() => decide("approve")}
        style={{ border: 0, borderRadius: 8, padding: "8px 11px", background: "#168653", color: "#fff", fontSize: 12, fontWeight: 650, cursor: busy ? "wait" : "pointer", opacity: busy ? .6 : 1 }}>
        {busy === "approve" ? "Gönderiliyor…" : "Onayla"}
      </button>
      <button type="button" disabled={!!busy} onClick={() => decide("reject")}
        style={{ border: 0, borderRadius: 8, padding: "8px 11px", background: "#c83d46", color: "#fff", fontSize: 12, fontWeight: 650, cursor: busy ? "wait" : "pointer", opacity: busy ? .6 : 1 }}>
        {busy === "reject" ? "Gönderiliyor…" : "Reddet"}
      </button>
      {error && <span role="alert" style={{ flexBasis: "100%", color: "#d34b53", fontSize: 12, lineHeight: 1.4 }}>{error}</span>}
    </div>
  );
}
