import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
export default async function AdminPage(){
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user) redirect("/admin/login");
 const {data:roles}=await supabase.from("user_roles").select("role").eq("user_id",user.id);
 const allowed=(roles??[]).some(r=>["admin","cashier","production"].includes(r.role));
 if(!allowed) return <main className="admin-shell"><h1>Akses belum diberikan</h1><p>Akun ini belum memiliki role SRUPUTT.</p></main>;
 const {count}=await supabase.from("orders").select("*",{count:"exact",head:true});
 return <main className="admin-shell"><header className="admin-top"><Link className="brand" href="/">SRUPUTT<span className="brand-dot">.</span></Link><span>{user.email}</span></header><div className="eyebrow">OPERATIONS</div><h1>Dashboard <em>staff.</em></h1><div className="stat-card"><span>Total pesanan</span><strong>{count??0}</strong><p>Seluruh pesanan pada Project A</p></div><p className="admin-hint">Dashboard awal. Modul pengelolaan pesanan, produk, event, slot pickup, dan promo akan dibangun mengikuti hak akses masing-masing role.</p></main>;
}