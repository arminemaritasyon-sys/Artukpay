import { auth } from "@/lib/auth/server";
import { ensureAdminProfile } from "@/lib/auth/access";
import { pool } from "@/lib/db";
export const dynamic="force-dynamic";
const cell=(v:unknown)=>'"'+String(v??"").replace(/"/g,'""')+'"';
export async function GET(){
 const {data:session}=await auth.getSession();
 if(!session?.user) return new Response("Unauthorized",{status:401});
 await ensureAdminProfile(session.user);
 const result=await pool.query("select id,transaction_type,status,amount,commission,customer_name,customer_reference,bank_reference,description,created_at from transactions order by created_at desc");
 const header=["ID","İşlem türü","Durum","Tutar","Komisyon","Müşteri","Müşteri referansı","Banka referansı","Açıklama","Tarih"];
 const lines=[header,...result.rows.map(r=>[r.id,r.transaction_type,r.status,r.amount,r.commission,r.customer_name,r.customer_reference,r.bank_reference,r.description,new Date(r.created_at).toISOString()])].map(row=>row.map(cell).join(";"));
 return new Response("\uFEFF"+lines.join("\r\n"),{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="artukpay-islemler.csv"',"Cache-Control":"no-store"}});
}