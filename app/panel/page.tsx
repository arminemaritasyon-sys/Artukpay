import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { pool } from "@/lib/db";
import PanelShell from "./panel-shell";
export const dynamic="force-dynamic";
export default async function Panel(){
 const {data:session}=await auth.getSession(); if(!session?.user) redirect("/auth/sign-in");
 const access=await pool.query("select access_level from admin_profiles where user_id=$1 and is_active=true limit 1",[session.user.id]);
 if(!access.rowCount) redirect("/auth/no-access");
 let stats={approvedIn:"0,00",approvedOut:"0,00",pending:0,commission:"0,00"};
 let rows:any[]=[];
 try{
  const [s,r]=await Promise.all([
   pool.query(`select
    coalesce(sum(amount) filter(where transaction_type='deposit' and status='approved'),0)::text as deposits,
    coalesce(sum(amount) filter(where transaction_type='withdrawal' and status='approved'),0)::text as withdrawals,
    count(*) filter(where status='pending')::int as pending,
    coalesce(sum(commission) filter(where status='approved'),0)::text as commission
    from transactions`),
   pool.query(`select id,transaction_type,status,amount::text,commission::text,customer_name,created_at from transactions order by created_at desc limit 8`)
  ]);
  const n=(v:string)=>Number(v||0).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2});
  stats={approvedIn:n(s.rows[0].deposits),approvedOut:n(s.rows[0].withdrawals),pending:s.rows[0].pending,commission:n(s.rows[0].commission)};
  rows=r.rows.map(x=>({...x,amount:n(x.amount),commission:n(x.commission),created_at:new Date(x.created_at).toLocaleString("tr-TR")}));
 }catch(e){console.error("Dashboard query failed",e);}
 return <PanelShell user={{name:session.user.name||session.user.email,email:session.user.email}} stats={stats} rows={rows}/>;
}