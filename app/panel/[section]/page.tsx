import { redirect,notFound } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { ensureAdminProfile } from "@/lib/auth/access";
import { pool } from "@/lib/db";
import { ArrowDownLeft,ArrowUpRight,Download,FileSpreadsheet,Landmark,ShieldCheck,Activity,BarChart3,Wallet,Clock3,CheckCircle2,XCircle,CalendarDays,Hash } from "lucide-react";
import PanelLayout from "../panel-layout";
import IbanManager from "../iban-manager";
import TransactionActions from "../transaction-actions";

export const dynamic="force-dynamic";
const pages:Record<string,{title:string,description:string}>={yatirimlar:{title:"Yatırımlar",description:"Gelen yatırım taleplerini görüntüleyin ve yönetin."},cekimler:{title:"Çekimler",description:"Çekim taleplerini görüntüleyin."},iban:{title:"IBAN Yönetimi",description:"Banka hesapları"},raporlar:{title:"Raporlama",description:"İşlem özeti"},excel:{title:"Excel İndirme",description:"Kayıtları dışa aktar"},log:{title:"İşlem Kayıtları",description:"Sistem hareketleri"},guvenlik:{title:"Güvenlik",description:"Hesap ve oturum"}};
const money=(v:any)=>Number(v||0).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2});
const statusLabel=(s:string)=>({pending:"Beklemede",approved:"Onaylandı",rejected:"Reddedildi",completed:"Tamamlandı",failed:"Başarısız"}[s]||s);
const dateLabel=(d:any)=>new Date(d).toLocaleString("tr-TR",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
export default async function SectionPage({params}:{params:Promise<{section:string}>}){
 const {section}=await params;const page=pages[section];if(!page)notFound();
 const {data:session}=await auth.getSession();if(!session?.user)redirect("/auth/sign-in");await ensureAdminProfile(session.user);
 let columns:string[]=[];let rows:any[]=[];let transactionIds:string[]=[];let error="";let accounts:any[]=[];let counts={deposits:0,withdrawals:0};let summary={pendingCount:0,approvedCount:0,rejectedCount:0,pendingAmount:"0",approvedAmount:"0",rejectedAmount:"0"};
 try{const c=await pool.query("select count(*) filter(where transaction_type='deposit')::int as deposits,count(*) filter(where transaction_type='withdrawal')::int as withdrawals from transactions");counts={deposits:c.rows[0].deposits,withdrawals:c.rows[0].withdrawals};}catch(e){console.error("Sidebar counts failed",e);}
 try{
  if(section==="yatirimlar"){
   const [q,s]=await Promise.all([
    pool.query("select id,customer_name,customer_reference,amount,commission,status,description,created_at from transactions where transaction_type='deposit' order by created_at desc limit 200"),
    pool.query("select count(*) filter(where status='pending')::int as pending_count,count(*) filter(where status='approved')::int as approved_count,count(*) filter(where status='rejected')::int as rejected_count,coalesce(sum(amount) filter(where status='pending'),0)::text as pending_amount,coalesce(sum(amount) filter(where status='approved'),0)::text as approved_amount,coalesce(sum(amount) filter(where status='rejected'),0)::text as rejected_amount from transactions where transaction_type='deposit'")
   ]);
   rows=q.rows;transactionIds=q.rows.map(r=>r.id);summary={pendingCount:s.rows[0].pending_count,approvedCount:s.rows[0].approved_count,rejectedCount:s.rows[0].rejected_count,pendingAmount:s.rows[0].pending_amount,approvedAmount:s.rows[0].approved_amount,rejectedAmount:s.rows[0].rejected_amount};
  }else if(section==="cekimler"){
   const q=await pool.query("select id,customer_name,customer_reference,amount,commission,status,description,created_at from transactions where transaction_type='withdrawal' order by created_at desc limit 200");rows=q.rows;transactionIds=q.rows.map(r=>r.id);columns=["Müşteri","Referans","Tutar","Komisyon","Durum","Açıklama","Tarih"];
  }else if(section==="iban"){
   const q=await pool.query("select id,title,holder_name,bank_name,iban,currency,is_active,min_deposit,max_deposit,created_at from iban_accounts order by created_at desc limit 200");accounts=q.rows;columns=["Hesap","Hesap sahibi","Banka","IBAN","Para birimi","Durum","Tarih"];rows=q.rows.map(r=>[r.title,r.holder_name,r.bank_name,r.iban,r.currency,r.is_active?"Aktif":"Pasif",new Date(r.created_at).toLocaleDateString("tr-TR")]);
  }else if(section==="log"){
   const q=await pool.query("select actor_user_id,action,entity_type,entity_id,details,created_at from audit_logs order by created_at desc limit 200");columns=["Kullanıcı","İşlem","Kayıt türü","Kayıt no","Detay","Tarih"];rows=q.rows.map(r=>[r.actor_user_id||"—",r.action,r.entity_type||"—",r.entity_id||"—",JSON.stringify(r.details||{}),new Date(r.created_at).toLocaleString("tr-TR")]);
  }else if(section==="raporlar"){
   const q=await pool.query("select transaction_type,status,count(*)::int as total,coalesce(sum(amount),0)::text as amount,coalesce(sum(commission),0)::text as commission from transactions group by transaction_type,status order by transaction_type,status");columns=["İşlem türü","Durum","Adet","Toplam tutar","Komisyon"];rows=q.rows.map(r=>[r.transaction_type==="deposit"?"Yatırım":r.transaction_type==="withdrawal"?"Çekim":r.transaction_type,statusLabel(r.status),r.total.toLocaleString("tr-TR"),money(r.amount)+" ₺",money(r.commission)+" ₺"]);
  }
 }catch(e){console.error("Section query failed",section,e);error="Veriler yüklenemedi. Yeniden deneyin.";}
 const Icon=section==="yatirimlar"?ArrowDownLeft:section==="cekimler"?ArrowUpRight:section==="iban"?Landmark:section==="raporlar"?BarChart3:section==="excel"?FileSpreadsheet:section==="log"?Activity:ShieldCheck;
 return <PanelLayout user={{name:session.user.name||session.user.email,email:session.user.email}} counts={counts}>
  <div className="page-heading"><div><p className="eyebrow">ARTUKPAY / YÖNETİM</p><h1>{page.title}</h1><span>{page.description}</span></div></div>
  {section==="yatirimlar"?<>
   <div className="investment-summary">
    <div className="investment-stat pending"><span><Clock3 size={17}/> Bekleyenler</span><strong>{summary.pendingCount.toLocaleString("tr-TR")}</strong><small>{money(summary.pendingAmount)} ₺</small></div>
    <div className="investment-stat approved"><span><CheckCircle2 size={17}/> Onaylananlar</span><strong>{summary.approvedCount.toLocaleString("tr-TR")}</strong><small>{money(summary.approvedAmount)} ₺</small></div>
    <div className="investment-stat rejected"><span><XCircle size={17}/> Reddedilenler</span><strong>{summary.rejectedCount.toLocaleString("tr-TR")}</strong><small>{money(summary.rejectedAmount)} ₺</small></div>
   </div>
   <section className="investment-panel"><div className="investment-panel-head"><div><h2>Yatırım talepleri</h2><p>Son işlemler ve işlem durumları</p></div><span className="investment-total">{rows.length} kayıt</span></div>
    {error?<p className="empty-state">{error}</p>:rows.length?<div className="investment-list">{rows.map((r,i)=><article className="investment-item" key={r.id}>
      <div className="investment-avatar"><Wallet size={20}/></div>
      <div className="investment-info"><div className="investment-name-line"><strong>{r.customer_name||"İsimsiz müşteri"}</strong><span className={"investment-status "+(r.status==="pending"?"is-pending":r.status==="approved"?"is-approved":r.status==="rejected"?"is-rejected":"")}>{statusLabel(r.status)}</span></div>
       <div className="investment-meta"><span><Hash size={13}/>{r.customer_reference||"Referans yok"}</span><span><CalendarDays size={13}/>{dateLabel(r.created_at)}</span></div>
       {r.description?<p className="investment-description">{r.description}</p>:null}
      </div>
      <div className="investment-value"><strong>{money(r.amount)} ₺</strong><small>Komisyon: {money(r.commission)} ₺</small></div>
      {r.status==="pending"&&String(r.description||"").startsWith("TEST CALLBACK")?<div className="investment-actions"><TransactionActions id={transactionIds[i]}/></div>:null}
     </article>)}</div>:<div className="investment-empty"><Wallet size={26}/><strong>Henüz yatırım talebi yok</strong><span>Yeni yatırım kayıtları burada görünecek.</span></div>}
   </section>
  </>:section==="iban"?<IbanManager initialAccounts={accounts}/>:section==="excel"?<section className="wide-action"><FileSpreadsheet size={26}/><div><h2>İşlem kayıtları</h2><p>Yatırım ve çekim verilerini CSV olarak indirin.</p></div><a className="export-button" href="/api/export/transactions"><Download size={17}/> CSV indir</a></section>:section==="guvenlik"?<section className="wide-action"><ShieldCheck size={25}/><div><h2>Oturum açık</h2><p>{session.user.email}</p></div><span className="status ok">Güvenli</span></section>:<section className="panel-card data-section"><div className="section-head"><div className="section-symbol"><Icon size={21}/></div><div className="record-count">{rows.length} kayıt</div></div>{error?<p className="empty-state">{error}</p>:<div className="data-wrap"><table className="data-table"><thead><tr>{columns.map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{rows.length?rows.map((row,i)=><tr key={i}>{row.map((cell:any,j:number)=><td key={j}>{String(cell)}</td>)}</tr>):<tr><td colSpan={columns.length} className="empty-state">Henüz kayıt bulunmuyor.</td></tr>}</tbody></table></div>}</section>}
 </PanelLayout>;
}
