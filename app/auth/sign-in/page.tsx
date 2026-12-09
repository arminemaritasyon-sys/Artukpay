"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import { ShieldCheck, ArrowRight, Eye, EyeOff } from "lucide-react";
export default function SignIn() {
 const [mode,setMode]=useState<"in"|"up">("in"),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[name,setName]=useState(""),[show,setShow]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const router=useRouter();
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{
  const result=mode==="in"?await authClient.signIn.email({email,password}):await authClient.signUp.email({email,password,name});
  if(result.error) throw new Error(result.error.message||"İşlem tamamlanamadı.");
  router.replace("/panel");router.refresh();
 }catch(err){setError(err instanceof Error?err.message:"Bir hata oluştu.");}finally{setBusy(false);}}
 return <main className="auth-shell"><section className="auth-brand"><div className="brand-mark">A</div><div><span className="brand-name">ARTUK<span>PAY</span></span><small>FİNANS YÖNETİM SİSTEMİ</small></div></section><section className="auth-card"><div className="auth-symbol"><ShieldCheck size={25}/></div><p className="eyebrow">GÜVENLİ YÖNETİM ERİŞİMİ</p><h1>{mode==="in"?"Tekrar hoş geldiniz":"Hesap oluşturun"}</h1><p className="muted">{mode==="in"?"Devam etmek için hesabınıza giriş yapın.":"ArtukPay yönetim hesabınızı oluşturun."}</p><form onSubmit={submit}>{mode==="up"&&<label>Ad soyad<input value={name} onChange={e=>setName(e.target.value)} required autoComplete="name" placeholder="Adınız soyadınız"/></label>}<label>E-posta adresi<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email" placeholder="ornek@artukpay.com"/></label><label>Şifre<div className="password-wrap"><input type={show?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} autoComplete={mode==="in"?"current-password":"new-password"} placeholder="En az 8 karakter"/><button type="button" className="eye-button" onClick={()=>setShow(!show)} aria-label="Şifreyi göster">{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></label>{error&&<p className="form-error">{error}</p>}<button className="submit-button" disabled={busy}>{busy?"İşleniyor":mode==="in"?"Giriş yap":"Hesap oluştur"}<ArrowRight size={17}/></button></form><p className="switch-auth">{mode==="in"?"Hesabınız yok mu?":"Zaten hesabınız var mı?"} <button onClick={()=>{setMode(mode==="in"?"up":"in");setError("");}}>{mode==="in"?"Kayıt olun":"Giriş yapın"}</button></p><div className="auth-foot"><span>256-bit şifreli bağlantı</span><span>ARTUKPAY © 2026</span></div></section></main>;
}