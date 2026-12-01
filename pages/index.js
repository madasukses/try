import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import Breadcrumb from '../components/Breadcrumb';
import ThemeToggle from '../components/ThemeToggle';
import { getSoal, catatPeserta } from '../lib/sheety';
import { formatJudulPaket, groupSoalByPaket, DURASI_MENIT } from '../lib/paketConfig';

export default function PilihPaket() {
  const router = useRouter();
  const [nama, setNama] = useState('');
  const [noWa, setNoWa] = useState('');
  const [identitasTersimpan, setIdentitasTersimpan] = useState(false);
  const [daftarPaket, setDaftarPaket] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const raw = sessionStorage.getItem('tryout_peserta');
    if (raw) {
      const p = JSON.parse(raw);
      setNama(p.nama);
      setNoWa(p.noWa);
      setIdentitasTersimpan(true);
    }
    getSoal().then((data) => setDaftarPaket(groupSoalByPaket(data)));
  }, []);

  async function simpanIdentitas(e) {
    e.preventDefault();
    if (!nama.trim() || !noWa.trim()) {
      setError('Nama dan nomor WhatsApp wajib diisi.');
      return;
    }
    if (!/^\d+$/.test(noWa.trim())) {
      setError('Nomor WhatsApp hanya boleh berisi angka.');
      return;
    }
    if (noWa.trim().length < 10) {
      setError('Nomor WhatsApp minimal 10 digit.');
      return;
    }
    setError('');
    const peserta = { nama: nama.trim(), noWa: noWa.trim(), waktuMulai: new Date().toISOString() };
    sessionStorage.setItem('tryout_peserta', JSON.stringify(peserta));
    setIdentitasTersimpan(true);
    catatPeserta(peserta);
  }

  function pilihPaket(kode) {
    if (!identitasTersimpan) {
      setError('Isi nama dan nomor WhatsApp terlebih dahulu.');
      return;
    }
    sessionStorage.setItem('tryout_kode_paket', kode);
    router.push('/persiapan');
  }

  return (
    <>
      <Head>
        <title>Try Out dan Latihan SKD</title>
      </Head>
      
      {/* Background: Menggunakan slate-50 (Light) dan slate-950 (Dark) agar kontras elegan */}
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 px-4 sm:px-6 py-8 font-sans transition-colors duration-300">
        <div className="max-w-5xl mx-auto">
          
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Try Out' }]} />
            <ThemeToggle />
          </div>

          {/* Banner */}
          <img
            src="https://i.ibb.co.com/0j63jFQ9/03ef16b3-f49c-435f-a93c-d3ab10247031.webp"
            alt="Banner"
            className="w-full rounded-3xl mb-8 object-cover shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10"
          />

          {/* Hero Section */}
          <div className="mb-10 text-center sm:text-left">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-3">
              Try Out & Latihan <span className="text-brand-600 dark:text-brand-400">SKD</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base max-w-2xl">
              Persiapkan dirimu menghadapi seleksi dengan simulasi Computer Assisted Test (CAT) yang realistis.
            </p>
          </div>

          {/* Form Identitas */}
          {!identitasTersimpan && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 mb-10 max-w-2xl transition-all">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Data Peserta</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Isi identitas sekali saja sebelum memilih paket.</p>
              
              <form onSubmit={simpanIdentitas} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">Nama Lengkap</label>
                    <input
                      type="text"
                      value={nama}
                      onChange={(e) => setNama(e.target.value)}
                      placeholder="Sesuai identitas"
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">Nomor WhatsApp</label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      value={noWa}
                      onChange={(e) => setNoWa(e.target.value.replace(/\D/g, ''))}
                      placeholder="Contoh: 081234567890"
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all"
                    />
                  </div>
                </div>
                
                {error && <p className="text-red-500 dark:text-red-400 text-sm font-medium">{error}</p>}
                
                <button
                  type="submit"
                  className="w-full sm:w-auto mt-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 text-sm font-semibold px-6 py-3 rounded-xl transition-all shadow-sm"
                >
                  Simpan & Lanjutkan
                </button>
              </form>
            </div>
          )}

          {/* Kartu Identitas Tersimpan */}
          {identitasTersimpan && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm px-5 py-4 mb-10 flex items-center justify-between max-w-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Peserta Terdaftar</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{nama}</p>
                </div>
              </div>
              <button
                onClick={() => setIdentitasTersimpan(false)}
                className="text-sm font-medium text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400 transition-colors"
              >
                Ganti
              </button>
            </div>
          )}

          {/* Label Section */}
          <div className="flex items-center justify-between mb-4 mt-8">
            <h2 className="text-sm font-bold text-slate-400 dark:text-slate-500 tracking-widest uppercase">Paket Tersedia</h2>
          </div>

          {/* Loading / Empty State */}
          {daftarPaket === null && (
            <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
              <div className="w-4 h-4 border-2 border-slate-300 dark:border-slate-700 border-t-brand-500 dark:border-t-brand-400 rounded-full animate-spin"></div>
              Memuat daftar paket...
            </div>
          )}

          {daftarPaket !== null && daftarPaket.length === 0 && (
            <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 border-dashed">
              <p className="text-sm text-slate-400 dark:text-slate-500">Belum ada soal di Sheet. Hubungi admin.</p>
            </div>
          )}

          {/* Grid Paket */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {daftarPaket?.map(({ kode, jumlah }) => (
              <button
                key={kode}
                onClick={() => pilihPaket(kode)}
                className="group text-left bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-brand-300 dark:hover:border-brand-700 transition-all duration-300 p-6 flex flex-col relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-400 to-brand-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mb-2 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                  {formatJudulPaket(kode)}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 flex-grow">
                  Simulasi ujian Computer Assisted Test — TWK, TIU, dan TKP.
                </p>
                
                <div className="grid grid-cols-2 gap-3 mt-auto w-full">
                  <div className="bg-slate-50 dark:bg-slate-950/50 rounded-xl px-4 py-3 border border-slate-100 dark:border-slate-800/50">
                    <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 tracking-wider mb-1">JUMLAH SOAL</p>
                    <p className="text-base font-bold text-slate-800 dark:text-slate-200">{jumlah} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">soal</span></p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-950/50 rounded-xl px-4 py-3 border border-slate-100 dark:border-slate-800/50">
                    <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 tracking-wider mb-1">DURASI</p>
                    <p className="text-base font-bold text-slate-800 dark:text-slate-200">{DURASI_MENIT} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">mnt</span></p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Footer Admin */}
          <div className="text-center mt-16 pb-8">
            <Link href="/admin" className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors bg-slate-100 dark:bg-slate-900 px-4 py-2 rounded-full border border-transparent dark:border-slate-800">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              Area Admin
            </Link>
          </div>
          
        </div>
      </main>
    </>
  );
}
