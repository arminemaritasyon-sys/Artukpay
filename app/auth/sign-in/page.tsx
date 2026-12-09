"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import { Eye, EyeOff } from "lucide-react";

export default function SignIn() {
 const [mode,setMode]=useState<"in"|"up">("in");
 const [email,setEmail]=useState("");
 const [password,setPassword]=useState("");
 const [name,setName]=useState("");
 const [show,setShow]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const router=useRouter();
 async function submit(e:React.FormEvent){
  e.preventDefault();setBusy(true);setError("");
  try{
   const result=mode==="in"?await authClient.signIn.email({email,password}):await authClient.signUp.email({email,password,name});
   if(result.error) throw new Error(result.error.message||"İşlem tamamlanamadı.");
   router.replace("/panel");router.refresh();
  }catch(err){setError(err instanceof Error?err.message:"Bir hata oluştu.");}
  finally{setBusy(false);}
 }
 return <main className="auth-shell auth-minimal">
  <section className="auth-brand"><div className="brand-mark">A</div><div><span className="brand-name">ARTUK<span>PAY</span></span></div></section>
  <section className="auth-card">
   <h1>{mode==="in"?"Giriş yapın":"Hesap oluşturun"}</h1>
   <form onSubmit={submit}>
    {mode==="up"&&<label>Ad soyad<input value={name} onChange={e=>setName(e.target.value)} required autoComplete="name" placeholder="Adınız soyadınız"/></label>}
    <label>E-posta<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email" placeholder="E-posta adresiniz"/></label>
    <label>Şifre<div className="password-wrap"><input type={show?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} autoComplete={mode==="in"?"current-password":"new-password"} placeholder="Şifreniz"/><button type="button" className="eye-button" onClick={()=>setShow(!show)} aria-label="Şifreyi göster">{show?<EyeOff size={20}/>:<Eye size={20}/>}</button></div></label>
    {error&&<p className="form-error">{error}</p>}
    <button className="submit-button" disabled={busy}>{busy?"Bekleyin":mode==="in"?"Giriş yap":"Kayıt ol"}</button>
   </form>
   <p className="switch-auth">{mode==="in"?"Hesabınız yok mu?":"Hesabınız var mı?"} <button onClick={()=>{setMode(mode==="in"?"up":"in");setError("");}}>{mode==="in"?"Kayıt olun":"Giriş yapın"}</button></p>
  </section>
 </main>;
}
