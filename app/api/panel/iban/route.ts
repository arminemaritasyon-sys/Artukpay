import { NextRequest } from "next/server";
import { auth } from "@/lib/auth/server";
import { ensureAdminProfile } from "@/lib/auth/access";
import { pool } from "@/lib/db";
export const dynamic="force-dynamic";
const validTurkishIban=(value:string)=>{const iban=value.replace(/\s+/g,"").toUpperCase();if(!/^TR\d{24}$/.test(iban))return false;const rearranged=iban.slice(4)+iban.slice(0,4);let expanded="";for(const ch of rearranged)expanded+=/[A-Z]/.test(ch)?String(ch.charCodeAt(0)-55):ch;let remainder=0;for(const ch of expanded)remainder=(remainder*10+Number(ch))%97;return remainder===1;};
export async function POST(request:NextRequest){
 const {data:session}=await auth.getSession();
 if(!session?.user)return Response.json({error:"Oturum gerekli."},{status:401});
 await ensureAdminProfile(session.user);
 const body=await request.json().catch(()=>null);
 const bankName=String(body?.bankName||"").trim(),holderName=String(body?.holderName||"").trim().replace(/\s+/g," "),iban=String(body?.iban||"").replace(/\s+/g,"").toUpperCase();
 const min=Number(body?.minDeposit),max=body?.maxDeposit===""||body?.maxDeposit==null?null:Number(body.maxDeposit);
 const allowed=["Akbank","Albaraka Türk Katılım Bankası","Alternatif Bank","Anadolubank","Bank of America İstanbul","Bank of China Turkey","Burgan Bank","Citibank","DenizBank","Deutsche Bank","Emlak Katılım Bankası","Enpara Bank","Fibabanka","Garanti BBVA","Halkbank","HSBC","ICBC Turkey Bank","ING Bank","İller Bankası","Kuveyt Türk Katılım Bankası","Odea Bank","QNB","Rabobank","Şekerbank","T.C. Ziraat Bankası","TEB","Türkiye Finans Katılım Bankası","Türkiye İş Bankası","Türkiye Sınai Kalkınma Bankası","Vakıf Katılım Bankası","VakıfBank","Yapı Kredi","Ziraat Katılım Bankası"];
 if(!allowed.includes(bankName))return Response.json({error:"Geçerli bir banka seçin."},{status:400});
 if(holderName.length<3||holderName.length>100)return Response.json({error:"Ad soyad alanını kontrol edin."},{status:400});
 if(!validTurkishIban(iban))return Response.json({error:"IBAN geçersiz. TR ile başlayan 26 karakterli geçerli bir IBAN girin."},{status:400});
 if(!Number.isFinite(min)||min<0||(max!==null&&(!Number.isFinite(max)||max<=0||max<min)))return Response.json({error:"Minimum ve maksimum yatırım tutarlarını kontrol edin."},{status:400});
 try{const title=bankName+" - "+holderName;const result=await pool.query("insert into iban_accounts(title,holder_name,bank_name,iban,currency,is_active,min_deposit,max_deposit) values($1,$2,$3,$4,'TRY',true,$5,$6) returning id,title,holder_name,bank_name,iban,currency,is_active,min_deposit,max_deposit,created_at",[title,holderName,bankName,iban,min,max]);return Response.json({account:result.rows[0]},{status:201});}
 catch(error:any){if(error?.code==="23505")return Response.json({error:"Bu IBAN zaten kayıtlı."},{status:409});console.error("IBAN create failed",error);return Response.json({error:"IBAN kaydedilemedi."},{status:500});}
}