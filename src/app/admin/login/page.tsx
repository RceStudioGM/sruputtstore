 "use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
export default function LoginPage(){
 const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const router=useRouter();
 async function submit(e:React.FormEvent){
  e.preventDefault();
  setBusy(true);
  setError("");

  try {
   const supabase=createClient();
   const {error}=await supabase.auth.signInWithPassword({email,password});
   if(error){
    setError("Email atau password tidak valid. Silakan coba lagi.");
    return;
   }
   router.push("/admin");
   router.refresh();
  } catch {
   setError("Login belum dapat diproses. Silakan coba lagi.");
  } finally {
   setBusy(false);
  }
 }
 return <main className="login-wrap"><form className="login-card" onSubmit={submit}><Link className="brand" href="/"><span className="brand-mark">S</span> SRUPUTT<span className="brand-dot">.</span></Link><div className="eyebrow">STAFF ACCESS</div><h1>Welcome<br/><em>back.</em></h1><label>Email<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} /></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} /></label>{error&&<p className="form-error" role="alert">{error}</p>}<button className="btn-primary" disabled={busy}>{busy?"Memproses…":"Masuk dashboard →"}</button><p className="login-note">Akses khusus admin, kasir, dan tim produksi.</p></form></main>;
}