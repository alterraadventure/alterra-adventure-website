import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight, Mountain, Menu, X, ShieldCheck, MapPin, CalendarDays,
  Users, Bike, Compass, MessageCircle, LayoutDashboard, LogOut, RefreshCw,
  CheckCircle2, Clock3, Wallet, TrendingUp, ClipboardList, ChevronDown
} from "lucide-react";
import { supabase, hasSupabaseConfig, adminWhatsApp, formatRupiah, makeBookingCode } from "./lib";

const destinations = [
  "Gunung Semeru", "Gunung Arjuno–Welirang", "Gunung Argopuro",
  "Gunung Ijen", "Gunung Penanggungan", "Gunung Butak",
  "Gunung Panderman", "Gunung Raung", "Gunung Kawi"
];

const initialForm = {
  full_name: "", phone: "", email: "", destination: "Gunung Argoklono",
  trip_date: "", participant_count: "2", departure_time: "",
  pickup_address: "", pickup_maps: "", dropoff_address: "", dropoff_maps: "",
  guide_option: "Dengan guide", experience: "", health_notes: "",
  emergency_name: "", emergency_relation: "", emergency_phone: "", notes: "",
  participants: ""
};

function Header({ onAdmin }) {
  const [open, setOpen] = useState(false);
  return <header className="header">
    <a className="brand" href="#home"><img src="/alterra-logo.svg" alt="ALTERRA ADVENTURE" /><span>ALTERRA <b>ADVENTURE</b></span></a>
    <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X/> : <Menu/>}</button>
    <nav className={open ? "nav nav-open" : "nav"}>
      <a href="#destinasi" onClick={() => setOpen(false)}>Destinasi</a>
      <a href="#layanan" onClick={() => setOpen(false)}>Layanan</a>
      <a href="#booking" onClick={() => setOpen(false)}>Cara Booking</a>
      <button className="nav-admin" onClick={() => { setOpen(false); onAdmin(); }}>Admin</button>
    </nav>
  </header>;
}

function BookingForm() {
  const [form, setForm] = useState(initialForm);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const update = (key, value) => setForm(old => ({ ...old, [key]: value }));

  async function submit(e) {
    e.preventDefault();
    setMessage(null);
    if (!hasSupabaseConfig) {
      setMessage({ type: "error", text: "Website belum dihubungkan ke database. Hubungi admin untuk pemesanan sementara." });
      return;
    }
    if (new Date(form.trip_date + "T00:00:00") < new Date(new Date().toDateString())) {
      setMessage({ type: "error", text: "Tanggal perjalanan tidak boleh di masa lalu." });
      return;
    }
    setBusy(true);
    const booking_code = makeBookingCode();
    const payload = {
      booking_code,
      full_name: form.full_name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || null,
      destination: form.destination,
      trip_date: form.trip_date,
      participant_count: Number(form.participant_count),
      departure_time: form.departure_time,
      pickup_address: form.pickup_address.trim(),
      pickup_maps: form.pickup_maps.trim() || null,
      dropoff_address: form.dropoff_address.trim(),
      dropoff_maps: form.dropoff_maps.trim() || null,
      guide_option: form.guide_option,
      experience: form.experience || null,
      health_notes: form.health_notes.trim() || null,
      emergency_name: form.emergency_name.trim(),
      emergency_relation: form.emergency_relation.trim(),
      emergency_phone: form.emergency_phone.trim(),
      participants: form.participants.trim() || null,
      notes: form.notes.trim() || null,
      booking_status: "pending",
      payment_status: "unpaid",
      total_price: 0
    };
    const { error } = await supabase.from("bookings").insert(payload);
    setBusy(false);
    if (error) {
      setMessage({ type: "error", text: "Pengajuan belum berhasil disimpan. Periksa koneksi atau hubungi admin. (" + error.message + ")" });
      return;
    }
    setMessage({ type: "success", text: `Pengajuan terkirim. Simpan kode booking kamu: ${booking_code}. Admin akan menghubungi untuk pengecekan jadwal dan penawaran harga.` });
    setForm(initialForm);
  }

  const input = (label, key, props = {}) => <label className="field">{label}<input value={form[key]} onChange={e => update(key, e.target.value)} {...props}/></label>;
  const select = (label, key, options) => <label className="field">{label}<select value={form[key]} onChange={e => update(key, e.target.value)}>{options.map(o => <option key={o} value={o}>{o}</option>)}</select></label>;
  const textarea = (label, key, props = {}) => <label className="field">{label}<textarea value={form[key]} onChange={e => update(key, e.target.value)} {...props}/></label>;

  return <form className="booking-form" onSubmit={submit}>
    <div className="form-heading"><span className="eyebrow">BOOKING REQUEST</span><h2>Rencanakan perjalananmu.</h2><p>Isi data berikut. Pengajuan belum menjadi booking terkonfirmasi sampai admin memeriksa ketersediaan dan pembayaran.</p></div>
    <h3>01 · Data pemesan</h3>
    <div className="form-grid">
      {input("Nama lengkap *", "full_name", {required:true, placeholder:"Nama sesuai identitas"})}
      {input("Nomor WhatsApp *", "phone", {required:true, type:"tel", placeholder:"08xxxxxxxxxx"})}
      {input("Email (opsional)", "email", {type:"email", placeholder:"nama@email.com"})}
    </div>
    <h3>02 · Detail perjalanan</h3>
    <div className="form-grid">
      {select("Destinasi yang diminati *", "destination", ["Gunung Argoklono", ...destinations])}
      {input("Tanggal keberangkatan *", "trip_date", {required:true, type:"date", min:new Date().toISOString().slice(0,10)})}
      {select("Jumlah peserta *", "participant_count", Array.from({length:20},(_,i)=>String(i+1)))}
      {input("Jam keberangkatan *", "departure_time", {required:true, type:"time"})}
      {select("Pilihan guide", "guide_option", ["Dengan guide","Tanpa guide","Konsultasikan dahulu"])}
    </div>
    <p className="notice">Destinasi selain yang telah dikonfirmasi admin masih berupa permintaan. Ketersediaan jalur, izin, kuota, dan kondisi operasional akan diperiksa sebelum penawaran.</p>
    <h3>03 · Penjemputan & pengantaran</h3>
    <div className="form-grid">
      {textarea("Alamat titik penjemputan *", "pickup_address", {required:true, placeholder:"Alamat lengkap dan patokan lokasi"})}
      {input("Link Google Maps penjemputan", "pickup_maps", {type:"url", placeholder:"https://maps.app.goo.gl/..."})}
      {textarea("Alamat titik pengantaran *", "dropoff_address", {required:true, placeholder:"Alamat lengkap dan patokan lokasi"})}
      {input("Link Google Maps pengantaran", "dropoff_maps", {type:"url", placeholder:"https://maps.app.goo.gl/..."})}
    </div>
    <p className="notice">Transportasi motor digunakan sesuai kapasitas aman dan jumlah pengendara yang tersedia. Rute penjemputan/pengantaran dikonfirmasi admin sebelum pembayaran.</p>
    <h3>04 · Data keselamatan</h3>
    <div className="form-grid">
      {input("Nama kontak darurat *", "emergency_name", {required:true})}
      {input("Hubungan dengan peserta *", "emergency_relation", {required:true})}
      {input("Nomor kontak darurat *", "emergency_phone", {required:true, type:"tel"})}
      {select("Pengalaman mendaki", "experience", ["Belum pernah","1–2 kali","3–5 kali","Lebih dari 5 kali"])}
    </div>
    {textarea("Informasi kesehatan relevan (rahasia)", "health_notes", {placeholder:"Tuliskan alergi, kondisi atau kebutuhan yang perlu diketahui demi keselamatan. Jangan masukkan informasi yang tidak relevan."})}
    {textarea("Nama peserta lain (opsional)", "participants", {placeholder:"Tulis nama peserta lain, pisahkan dengan baris baru."})}
    {textarea("Catatan tambahan", "notes", {placeholder:"Permintaan khusus atau pertanyaan..."})}
    <label className="consent"><input type="checkbox" required/> Saya menyatakan data yang diberikan benar, bersedia mengikuti peraturan pengelola gunung dan arahan keselamatan, serta memahami bahwa pengajuan ini belum merupakan konfirmasi booking.</label>
    <button className="button button-gold submit-button" disabled={busy}>{busy ? "Mengirim..." : "Kirim pengajuan booking"} <ArrowRight size={18}/></button>
    {message && <div className={message.type === "success" ? "success-box" : "error-box"}>{message.text}</div>}
    <small className="privacy">Data digunakan untuk administrasi dan keselamatan perjalanan. Batasi akses data kesehatan dan kontak darurat hanya kepada petugas yang memerlukannya.</small>
  </form>;
}

function PublicSite({ onAdmin }) {
  return <><Header onAdmin={onAdmin}/>
    <main>
      <section className="hero" id="home">
        <div className="hero-image"></div><div className="hero-content">
          <span className="eyebrow">PRIVATE MOUNTAIN TRIP · EAST JAVA</span>
          <h1>Beyond<br/><em>the ordinary.</em></h1>
          <p>Perjalanan privat, pengalaman yang lebih personal. Temukan jalur, cerita, dan pemandangan baru bersama ALTERRA ADVENTURE.</p>
          <a className="button button-gold" href="#booking">Mulai booking <ArrowRight size={18}/></a>
          <div className="hero-meta"><span><ShieldCheck size={16}/> Utamakan keselamatan</span><span><Compass size={16}/> Perjalanan personal</span></div>
        </div>
        <div className="hero-mark">ALTERRA <b>ADVENTURE</b></div>
      </section>

      <section className="intro section-wrap">
        <span className="eyebrow">OUR APPROACH</span><h2>Perjalanan yang dirancang<br/><em>untuk ceritamu.</em></h2>
        <p>ALTERRA ADVENTURE melayani permintaan private trip pendakian dengan koordinasi perjalanan, penjemputan dan pengantaran sesuai kesepakatan, serta pilihan layanan guide.</p>
      </section>

      <section className="destinations section-wrap" id="destinasi">
        <div className="section-title"><div><span className="eyebrow">EXPLORE EAST JAVA</span><h2>Temukan tujuanmu.</h2></div><span className="section-note">Daftar destinasi permintaan</span></div>
        <div className="destination-grid">
          {[
            ["Gunung Semeru","Mahameru dan lanskap pegunungan"],
            ["Arjuno–Welirang","Jalur hutan dan punggungan"],
            ["Gunung Argopuro","Lintasan panjang dan alam liar"],
            ["Gunung Ijen","Kawasan vulkanik dan kawah"],
            ["Gunung Penanggungan","Pendakian dan situs sejarah"],
            ["Gunung Butak","Hutan dan pemandangan puncak"]
          ].map(([name,desc],i)=><article className="destination-card" key={name}>
            <div className={`destination-photo photo-${i+1}`}><span>0{i+1}</span></div>
            <div className="destination-copy"><h3>{name}</h3><p>{desc}</p><span className="availability">Perlu konfirmasi admin</span></div>
          </article>)}
        </div>
        <p className="notice wide-notice">Nama destinasi ditampilkan sebagai pilihan permintaan, bukan jaminan trip tersedia. Status jalur, kuota, perizinan, dan aturan terbaru wajib diperiksa kepada pengelola resmi sebelum perjalanan dijual.</p>
      </section>

      <section className="services section-wrap" id="layanan">
        <span className="eyebrow">OUR SERVICE</span><h2>Lebih personal di setiap langkah.</h2>
        <div className="service-grid">
          <div><Bike/><h3>Penjemputan & pengantaran</h3><p>Koordinasi titik jemput dan antar berdasarkan rute serta kapasitas motor yang aman.</p></div>
          <div><Users/><h3>Private arrangement</h3><p>Perjalanan dirancang berdasarkan jumlah peserta dan kebutuhan rombongan.</p></div>
          <div><Compass/><h3>Guide opsional</h3><p>Pilihan guide disesuaikan dengan destinasi, aturan, dan ketersediaan petugas.</p></div>
          <div><ShieldCheck/><h3>Safety first</h3><p>Pemeriksaan kesiapan, informasi jalur, dan briefing sebelum keberangkatan.</p></div>
        </div>
      </section>

      <section className="booking-section" id="booking"><div className="section-wrap booking-layout">
        <div className="booking-aside"><span className="eyebrow">START YOUR JOURNEY</span><h2>Siap membuat<br/><em>cerita baru?</em></h2><p>Kirim permintaan perjalanan. Admin akan memeriksa detail dan menghubungi kamu untuk penawaran resmi.</p><div className="aside-point"><CalendarDays/> Pilih tanggal perjalanan</div><div className="aside-point"><MapPin/> Tentukan titik jemput dan antar</div><div className="aside-point"><MessageCircle/> Lanjutkan koordinasi dengan admin</div></div>
        <BookingForm/>
      </div></section>

      <section className="how section-wrap" id="booking-info"><span className="eyebrow">HOW IT WORKS</span><h2>Booking dalam beberapa langkah.</h2><div className="steps">
        {["Kirim formulir permintaan","Admin cek jadwal, jalur dan transportasi","Terima rincian harga & fasilitas","Bayar lunas setelah detail disepakati","Terima konfirmasi dan kode booking"].map((s,i)=><div className="step" key={s}><b>0{i+1}</b><p>{s}</p></div>)}
      </div></section>
    </main>
    <footer className="footer"><div className="footer-brand"><img src="/alterra-logo.svg"/><div><b>ALTERRA ADVENTURE</b><span>BEYOND THE ORDINARY.</span></div></div><p>Private Mountain Trip · East Java, Indonesia</p><small>Informasi destinasi dan jadwal dapat berubah mengikuti ketentuan pengelola gunung, cuaca, dan keselamatan.</small><button className="footer-admin" onClick={onAdmin}>Akses admin</button></footer>
  </>;
}

function Admin({ onBack }) {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [tab, setTab] = useState("bookings");
  const [expenseForm, setExpenseForm] = useState({description:"", amount:"", expense_date:new Date().toISOString().slice(0,10)});
  const [showExpense, setShowExpense] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({data}) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => listener.subscription.unsubscribe();
  }, []);

  async function signIn(e) {
    e.preventDefault(); setLoading(true); setError("");
    const {data, error} = await supabase.auth.signInWithPassword({email, password});
    setLoading(false);
    if (error) setError(error.message); else setSession(data.session);
  }
  async function loadData() {
    if (!supabase) return;
    setLoading(true); setError("");
    const [b,e] = await Promise.all([
      supabase.from("bookings").select("*").order("created_at",{ascending:false}),
      supabase.from("expenses").select("*").order("expense_date",{ascending:false})
    ]);
    if (b.error || e.error) setError((b.error || e.error).message);
    setBookings(b.data || []); setExpenses(e.data || []); setLoading(false);
  }
  useEffect(() => { if (session) loadData(); }, [session]);
  async function updateBooking(id, field, value) {
    const {error} = await supabase.from("bookings").update({[field]:value}).eq("id",id);
    if (error) setError(error.message); else loadData();
  }
  async function addExpense(e) {
    e.preventDefault();
    const {error} = await supabase.from("expenses").insert({
      description:expenseForm.description, amount:Number(expenseForm.amount), expense_date:expenseForm.expense_date
    });
    if (error) setError(error.message); else { setExpenseForm({description:"",amount:"",expense_date:new Date().toISOString().slice(0,10)}); setShowExpense(false); loadData(); }
  }
  async function logout() { await supabase.auth.signOut(); setSession(null); }

  if (!hasSupabaseConfig) return <div className="admin-shell"><div className="admin-card"><button className="back-link" onClick={onBack}>← Kembali ke website</button><h2>Dashboard ALTERRA</h2><div className="error-box">Database belum dikonfigurasi. Ikuti panduan README dan isi file .env.local terlebih dahulu.</div></div></div>;
  if (!session) return <div className="admin-shell"><form className="admin-card" onSubmit={signIn}><button type="button" className="back-link" onClick={onBack}>← Kembali ke website</button><img className="login-logo" src="/alterra-logo.svg"/><span className="eyebrow">OWNER ACCESS</span><h2>Masuk dashboard.</h2><p>Area privat pemilik ALTERRA ADVENTURE.</p><label className="field">Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label className="field">Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="button button-gold full" disabled={loading}>{loading?"Memeriksa...":"Masuk"}</button>{error && <div className="error-box">{error}</div>}</form></div>;

  const revenue = bookings.filter(b=>b.payment_status==="paid").reduce((sum,b)=>sum+Number(b.total_price||0),0);
  const cost = expenses.reduce((sum,e)=>sum+Number(e.amount||0),0);
  const paidCount = bookings.filter(b=>b.payment_status==="paid").length;
  return <div className="admin-shell"><div className="admin-top"><button className="back-link" onClick={onBack}>← Lihat website</button><div className="admin-top-right"><span>{session.user.email}</span><button className="icon-button" onClick={loadData}><RefreshCw size={17}/></button><button className="icon-button" onClick={logout}><LogOut size={17}/></button></div></div>
    <div className="admin-content"><div className="admin-title"><div><span className="eyebrow">OWNER CONTROL PANEL</span><h1>Ringkasan bisnis.</h1><p>Kelola pemesanan, pembayaran, dan biaya operasional.</p></div></div>
      <div className="stats-grid">
        <div className="stat-card"><ClipboardList/><span>Total booking</span><b>{bookings.length}</b></div>
        <div className="stat-card"><Users/><span>Total peserta</span><b>{bookings.reduce((s,b)=>s+Number(b.participant_count||0),0)}</b></div>
        <div className="stat-card"><Wallet/><span>Pendapatan terverifikasi</span><b>{formatRupiah(revenue)}</b></div>
        <div className="stat-card"><TrendingUp/><span>Selisih pendapatan - biaya</span><b>{formatRupiah(revenue-cost)}</b></div>
      </div>
      <div className="admin-tabs"><button className={tab==="bookings"?"active":""} onClick={()=>setTab("bookings")}>Pemesanan ({bookings.length})</button><button className={tab==="expenses"?"active":""} onClick={()=>setTab("expenses")}>Keuangan</button></div>
      {error && <div className="error-box">{error}</div>}
      {tab==="bookings" ? <div className="table-wrap"><div className="table-heading"><h2>Daftar booking</h2><span>{paidCount} pembayaran lunas</span></div>{loading ? <p>Memuat data...</p> : bookings.length===0 ? <div className="empty-state">Belum ada pengajuan booking.</div> : <div className="booking-list">{bookings.map(b=><article className="booking-row" key={b.id}><div className="booking-row-main"><b>{b.full_name}</b><span>{b.booking_code} · {b.destination}</span><small>{b.trip_date} · {b.participant_count} peserta · {b.phone}</small></div><div className="booking-actions"><label>Status booking<select value={b.booking_status} onChange={e=>updateBooking(b.id,"booking_status",e.target.value)}><option value="pending">Menunggu</option><option value="checking">Sedang diperiksa</option><option value="awaiting_payment">Menunggu pembayaran</option><option value="confirmed">Terkonfirmasi</option><option value="completed">Selesai</option><option value="cancelled">Dibatalkan</option></select></label><label>Pembayaran<select value={b.payment_status} onChange={e=>updateBooking(b.id,"payment_status",e.target.value)}><option value="unpaid">Belum dibayar</option><option value="paid">Lunas / diverifikasi</option><option value="refunded">Dikembalikan</option></select></label><label>Total harga (Rp)<input type="number" min="0" value={b.total_price||0} onChange={e=>setBookings(old=>old.map(x=>x.id===b.id?{...x,total_price:e.target.value}:x))} onBlur={e=>updateBooking(b.id,"total_price",Number(e.target.value))}/></label><a className="small-link" href={`https://wa.me/${String(b.phone||"").replace(/\D/g,"")}?text=${encodeURIComponent("Halo "+b.full_name+", kami dari ALTERRA ADVENTURE terkait booking "+b.booking_code+".")}`} target="_blank" rel="noreferrer">Hubungi peserta ↗</a></div><details className="booking-details"><summary>Lihat detail peserta & penjemputan</summary><p><b>Jemput:</b> {b.pickup_address} {b.pickup_maps && <a href={b.pickup_maps} target="_blank" rel="noreferrer">Buka peta</a>}</p><p><b>Antar:</b> {b.dropoff_address} {b.dropoff_maps && <a href={b.dropoff_maps} target="_blank" rel="noreferrer">Buka peta</a>}</p><p><b>Kontak darurat:</b> {b.emergency_name} ({b.emergency_relation}) · {b.emergency_phone}</p><p><b>Guide:</b> {b.guide_option} · <b>Pengalaman:</b> {b.experience||"-"}</p><p><b>Catatan kesehatan:</b> {b.health_notes||"-"}</p><p><b>Peserta lain:</b> {b.participants||"-"}</p><p><b>Catatan:</b> {b.notes||"-"}</p></details></article>)}</div>}</div>
      : <div className="table-wrap"><div className="table-heading"><div><h2>Catatan keuangan</h2><span>Pengeluaran operasional</span></div><button className="button button-dark" onClick={()=>setShowExpense(!showExpense)}>+ Tambah biaya</button></div>{showExpense && <form className="expense-form" onSubmit={addExpense}><label className="field">Keterangan<input required value={expenseForm.description} onChange={e=>setExpenseForm({...expenseForm,description:e.target.value})}/></label><label className="field">Jumlah (Rp)<input required type="number" min="1" value={expenseForm.amount} onChange={e=>setExpenseForm({...expenseForm,amount:e.target.value})}/></label><label className="field">Tanggal<input required type="date" value={expenseForm.expense_date} onChange={e=>setExpenseForm({...expenseForm,expense_date:e.target.value})}/></label><button className="button button-gold">Simpan biaya</button></form>}<div className="finance-summary"><div><span>Pendapatan lunas</span><b>{formatRupiah(revenue)}</b></div><div><span>Total biaya</span><b>{formatRupiah(cost)}</b></div><div><span>Selisih</span><b>{formatRupiah(revenue-cost)}</b></div></div>{expenses.length===0?<div className="empty-state">Belum ada biaya dicatat.</div>:expenses.map(x=><div className="expense-row" key={x.id}><span>{x.expense_date} · {x.description}</span><b>{formatRupiah(x.amount)}</b></div>)}</div>}
      <p className="admin-footnote">Catatan: status “Lunas” dan nominal harus diperbarui hanya setelah dana benar-benar diterima dan diverifikasi. Selisih pendapatan-biaya adalah ringkasan sederhana, belum termasuk kewajiban atau biaya yang belum dicatat.</p>
    </div>
  </div>;
}

export default function App() {
  const [admin, setAdmin] = useState(window.location.hash === "#admin");
  useEffect(() => {
    const fn = () => setAdmin(window.location.hash === "#admin");
    window.addEventListener("hashchange", fn);
    return () => window.removeEventListener("hashchange", fn);
  }, []);
  function openAdmin() { window.location.hash = "admin"; setAdmin(true); window.scrollTo(0,0); }
  function back() { window.location.hash = ""; setAdmin(false); window.scrollTo(0,0); }
  return admin ? <Admin onBack={back}/> : <PublicSite onAdmin={openAdmin}/>;
}