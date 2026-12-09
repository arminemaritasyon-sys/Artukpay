import Link from "next/link";
import { ShieldAlert } from "lucide-react";
export default function NoAccess(){return <main className="auth-shell"><section className="auth-card"><div className="auth-symbol"><ShieldAlert size={25}/></div><p className="eyebrow">ERİŞİM KONTROLÜ</p><h1>Yönetici yetkisi gerekli</h1><p className="muted">Bu hesap ArtukPay yönetim paneline erişim yetkisine sahip değil. Erişim için sistem yöneticinizle iletişime geçin.</p><Link className="submit-button" href="/auth/sign-in" style={{textDecoration:"none",alignItems:"center"}}>Giriş sayfasına dön</Link></section></main>}
