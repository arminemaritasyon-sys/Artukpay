import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { ensureAdminProfile } from "@/lib/auth/access";
import { pool } from "@/lib/db";
import { ArrowDownLeft, ArrowLeft, ArrowUpRight, Download, FileSpreadsheet, Landmark, ShieldCheck, Activity, BarChart3 } from "lucide-react";

export const dynamic="force-dynamic";
const pages:Record<string,{title:string,description:string}>={
 yatirimlar:{title:"Yatırımlar",description:"Yatırım hareketleri ve durumları."},
 cekimler:{title:"Çekimler",description:"Çekim talepleri ve işlem durumları."},
 iban:{title:"IBAN Yönetimi",description:"Kayıtlı banka hesapları."},
 raporlar:{title:"Raporlama",description:"Gerçek işlem kayıtlarından oluşturulan özet."},
 excel:{title:"Excel İndirme",description:"İşlem kayıtlarını CSV olarak dışa aktarın."},
 log:{title:"İşlem Kayıtları",description:"Sistemde tutulan yönetim ve işlem kayıtları."},
 guvenlik:{title:"Güvenlik",description:"Hesap oturumu ve güvenlik bilgileri."}
};
const money=(v:any)=>Number(v||0).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2});
export default async function SectionPage({params}:{params:Promise<{section:string}>}){
 const {section}=await params; const page=pages[section]; if(!page) notFound();
 const {data:session}=await auth.getSession(); if(!session?.user) redirect("/auth/sign-in");
 await ensureAdminProfile(session.user);
 let columns:string[]=[];let rows:any[]=[];let error="";
 try{
  if(section==="yatirimlar"||section==="cekimler"){
   const type=section==="yatirimlar"?"deposit":"withdrawal";
   const q=await pool.query("select id,customer_name,customer_reference,amount,commission,status,description,created_at from transactions where transaction_type=$1 order by created_at desc limit 200",[type]);
   columns=["Müşteri","Referans","Tutar","Komisyon","Durum","Açıklama","Tarih"];
   rows=q.rows.map(r=>[r.customer_name||"—",r.customer_reference||"—",money(r.amount)+" ₺",money(r.commission)+" ₺",r.status,r.description||"—",new Date(r.created_at).toLocaleString("tr-TR")]);
  }else if(section==="iban"){
   const q=await pool.query("select title,holder_name,bank_name,iban,currency,is_active,created_at from iban_accounts order by created_at desc limit 200");
   columns=["Hesap","Hesap sahibi","Banka","IBAN","Para birimi","Durum","Tarih"];
   rows=q.rows.map(r=>[r.title,r.holder_name,r.bank_name,r.iban,r.currency,r.is_active?"Aktif":"Pasif",new Date(r.created_at).toLocaleDateString("tr-TR")]);
  }else if(section==="log"){
   const q=await pool.query("select actor_user_id,action,entity_type,entity_id,details,created_at from audit_logs order by created_at desc limit 200");
   columns=["Kullanıcı","İşlem","Kayıt türü","Kayıt no","Detay","Tarih"];
   rows=q.rows.map(r=>[r.actor_user_id||"—",r.action,r.entity_type||"—",r.entity_id||"—",JSON.stringify(r.details||{}),new Date(r.created_at).toLocaleString("tr-TR")]);
  }else if(section==="raporlar"){
   const q=await pool.query("select transaction_type,status,count(*)::int as total,coalesce(sum(amount),0)::text as amount,coalesce(sum(commission),0)::text as commission from transactions group by transaction_type,status order by transaction_type,status");
   columns=["İşlem türü","Durum","Adet","Toplam tutar","Komisyon"];
   rows=q.rows.map(r=>[r.transaction_type==="deposit"?"Yatırım":r.transaction_type==="withdrawal"?"Çekim":r.transaction_type,r.status,r.total.toLocaleString("tr-TR"),money(r.amount)+" ₺",money(r.commission)+" ₺"]);
  }
 }catch(e){console.error("Section query failed",section,e);error="Veriler şu anda yüklenemedi. Lütfen tekrar deneyin.";}
 const Icon=section==="yatirimlar"?ArrowDownLeft:section==="cekimler"?ArrowUpRight:section==="iban"?Landmark:section==="raporlar"?BarChart3:section==="excel"?FileSpreadsheet:section==="log"?Activity:ShieldCheck;
 return <main className="section-page"><header className="section-top"><Link href="/panel" className="back-link"><ArrowLeft size={17}/> Panel</Link><span>ARTUKPAY</span></header><section className="section-card"><div className="section-title"><div className="section-symbol"><Icon size={22}/></div><div><p className="eyebrow">YÖNETİM PANELİ</p><h1>{page.title}</h1><p className="section-description">{page.description}</p></div></div>
 {section==="excel"?<div className="export-panel"><FileSpreadsheet size={28}/><div><b>İşlem kayıtlarını dışa aktar</b><p>Veritabanındaki gerçek yatırım ve çekim kayıtları CSV dosyası olarak indirilir.</p></div><a className="export-button" href="/api/export/transactions"><Download size={17}/> CSV indir</a></div>:section==="guvenlik"?<div className="security-info"><ShieldCheck size={22}/><div><b>Oturum açık</b><p>{session.user.email}</p><small>Bu hesap ArtukPay yönetim paneline erişebilir.</small></div></div>:<div className="data-wrap">{error?<p className="empty-state">{error}</p>:<table className="data-table"><thead><tr>{columns.map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{rows.length?rows.map((row,i)=><tr key={i}>{row.map((cell:any,j:number)=><td key={j}>{String(cell)}</td>)}</tr>):<tr><td colSpan={columns.length} className="empty-state">Henüz kayıt bulunmuyor.</td></tr>}</tbody></table>}</div>}
 </section></main>;
}