import Link from "next/link";
import { ArrowUpRight, Coffee, Leaf, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { EventRow, ProductRow } from "@/lib/types";
import { OrderPanel } from "@/components/order-panel";

export const revalidate = 60;
export default async function Home() {
  let events: EventRow[] = [], products: ProductRow[] = [], error = "";
  try {
    const supabase = await createClient();
    const now = new Date().toISOString();
    const [e,p] = await Promise.all([
      supabase.from("events").select("id,name,slug,description,event_date,is_published,order_opens_at,order_closes_at").eq("is_published",true).gte("event_date",now.slice(0,10)).order("event_date").limit(6),
      supabase.from("products").select("id,name,description,price,image_url,is_active").eq("is_active",true).order("name")
    ]);
    if(e.error) throw e.error; if(p.error) throw p.error;
    events = e.data ?? []; products = p.data ?? [];
  } catch (e) { error = e instanceof Error ? e.message : "Gagal memuat katalog."; }
  return <main>
    <header className="nav"><Link href="/" className="brand"><span className="brand-mark">S</span> SRUPUTT<span className="brand-dot">.</span></Link><nav><a href="#menu">Menu</a><a href="#event">Pre-order</a><a href="#cara">Cara Pesan</a></nav><a className="nav-cta" href="#menu">Pesan sekarang <ArrowUpRight size={16}/></a></header>
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow"><Sparkles size={15}/> FRESHLY MADE, HAPPILY SIPPED</div><h1>Segarnya bikin<br/><em>balik lagi.</em></h1><p>Teman paling pas buat nemenin harimu. Pilih rasa favorit, tentukan jadwal pickup, dan tinggal nikmati kesegarannya.</p><div className="hero-actions"><a className="btn-primary" href="#menu">Jelajahi menu <ArrowUpRight size={18}/></a><a className="text-link" href="#cara">Lihat cara pesan</a></div><div className="hero-meta"><span><Coffee size={16}/> Dibuat fresh</span><span><Leaf size={16}/> Pilihan rasa</span></div></div>
      <div className="hero-art"><div className="sun-disc"/><div className="drink drink-one"><div className="lid"/><div className="straw"/><div className="cup-label">SRU<br/>PUTT</div><div className="drink-shine"/></div><div className="drink drink-two"><div className="lid"/><div className="straw"/><div className="cup-label">SIP<br/>HAPPY</div></div><div className="floating-note note-a">made with<br/>good mood ✦</div><div className="floating-note note-b">your daily<br/>little treat</div><div className="sparkle s1">✳</div><div className="sparkle s2">✦</div></div>
    </section>
    <section className="ticker"><span>GOOD DRINKS • GOOD MOOD • GOOD DAYS • </span><span>GOOD DRINKS • GOOD MOOD • GOOD DAYS • </span></section>
    <section id="menu" className="section"><div className="section-head"><div><div className="eyebrow">PICK YOUR HAPPINESS</div><h2>Menu favorit <em>kamu.</em></h2></div><p>Temukan racikan yang pas buat mood hari ini.</p></div>
      {error ? <div className="notice">Katalog belum dapat dimuat: {error}. Pastikan environment Supabase sudah diatur.</div> : products.length ? <div className="product-grid">{products.map((p,i)=><article className="product-card" key={p.id}><div className={`product-image tone-${i%4}`}>{p.image_url ? <img src={p.image_url} alt={p.name}/> : <div className="cup-illustration"><span>SRU<br/>PUTT</span></div>}<span className="product-tag">{i===0?"BEST SELLER":i===1?"FRESH PICK":"FAN FAVORITE"}</span></div><div className="product-info"><div><h3>{p.name}</h3><p>{p.description || "Racikan segar dari SRUPUTT."}</p></div><strong>Rp{p.price.toLocaleString("id-ID")}</strong></div></article>)}</div> : <div className="empty-state"><div className="empty-icon">🥤</div><h3>Menu lagi disiapkan!</h3><p>Produk akan muncul di sini setelah admin menambahkan katalog.</p></div>}
    </section>
    <section id="event" className="event-section"><div className="event-intro"><div className="eyebrow">DON'T MISS THE DROP</div><h2>Pre-order<br/><em>dibuka!</em></h2><p>Pilih event yang tersedia, tentukan slot pengambilan, lalu nikmati pesananmu saat waktunya tiba.</p></div><div className="event-list">{events.length ? events.map(ev=><div className="event-row" key={ev.id}><div className="event-date">{new Date(ev.event_date+"T00:00:00").toLocaleDateString("id-ID",{day:"2-digit",month:"short"})}</div><div><h3>{ev.name}</h3><p>{ev.description || "Pre-order minuman SRUPUTT"}</p></div><span className="event-arrow">↗</span></div>) : <div className="event-empty">Belum ada event pre-order yang dipublikasikan.</div>}</div></section>
    <section id="cara" className="how-section"><div className="eyebrow">SIMPLE AS 1, 2, SIP!</div><h2>Gampang banget<br/><em>cara pesannya.</em></h2><div className="steps"><div><b>01</b><h3>Pilih menu</h3><p>Temukan minuman favoritmu dari katalog.</p></div><div><b>02</b><h3>Atur pickup</h3><p>Isi nama, WhatsApp, dan pilih jadwal ambil.</p></div><div><b>03</b><h3>Bayar & nikmati</h3><p>Bayar saat pickup. Pesanan siap dinikmati!</p></div></div></section>
    <footer><Link href="/" className="brand"><span className="brand-mark">S</span> SRUPUTT<span className="brand-dot">.</span></Link><p>Good drinks, better days. © {new Date().getFullYear()} SRUPUTT.</p></footer>
  </main>;
}