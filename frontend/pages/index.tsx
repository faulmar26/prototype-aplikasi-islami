import { useEffect, useState } from 'react';
import Link from 'next/link';
import DailyReminderShare from '../src/components/DailyReminderShare';
import { FeatureIcon } from '../src/components/FeatureIcon';
import PrayerSchedule from '../src/components/PrayerSchedule';
import { useAccount } from '../src/lib/account';

const shortcuts = [
  {
    href: '/quran',
    icon: 'quran',
    title: 'Al-Qur’an',
    description: 'Jelajahi surah dan temukan bacaan.',
    tone: 'violet',
  },
  {
    href: '/doa',
    icon: 'د',
    title: 'Doa harian',
    description: 'Kumpulan doa untuk menemani aktivitas.',
    tone: 'amber',
  },
  {
    href: '/prayer',
    icon: 'prayer',
    title: 'Jadwal salat',
    description: 'Lihat waktu salat sesuai lokasimu.',
    tone: 'green',
  },
];

const dailyReminders = [
  {
    text: 'Ingatlah, bahwa hanya dengan mengingat Allah hati akan selalu tenteram.',
    reference: 'QS. Ar-Ra’d: 28',
  },
  {
    text: 'Sesungguhnya beserta kesulitan ada kemudahan.',
    reference: 'QS. Al-Insyirah: 6',
  },
  {
    text: 'Allah tidak membebani seseorang, kecuali menurut kesanggupannya.',
    reference: 'QS. Al-Baqarah: 286',
  },
  {
    text: 'Barang siapa bertakwa kepada Allah, niscaya Dia akan membukakan jalan keluar baginya.',
    reference: 'QS. At-Talaq: 2',
  },
  {
    text: 'Wahai orang-orang yang beriman, mohonlah pertolongan (kepada Allah) dengan sabar dan salat. Sesungguhnya Allah beserta orang-orang yang sabar.',
    reference: 'QS. Al-Baqarah: 153',
  },
  {
    text: 'Maka, ingatlah kepada-Ku, Aku pun akan ingat kepadamu. Bersyukurlah kepada-Ku dan janganlah kamu ingkar kepada-Ku.',
    reference: 'QS. Al-Baqarah: 152',
  },
  {
    text: 'Apabila hamba-hamba-Ku bertanya kepadamu (Nabi Muhammad) tentang Aku, sesungguhnya Aku dekat. Aku mengabulkan permohonan orang yang berdoa apabila dia berdoa kepada-Ku.',
    reference: 'QS. Al-Baqarah: 186',
  },
  {
    text: 'Boleh jadi kamu membenci sesuatu, padahal itu baik bagimu dan boleh jadi kamu menyukai sesuatu, padahal itu buruk bagimu.',
    reference: 'QS. Al-Baqarah: 216',
  },
  {
    text: 'Janganlah kamu (merasa) lemah dan jangan (pula) bersedih hati, padahal kamu paling tinggi (derajatnya) jika kamu orang-orang mukmin.',
    reference: 'QS. Ali ’Imran: 139',
  },
  {
    text: 'Cukuplah Allah (menjadi penolong) bagi kami dan Dia sebaik-baik pelindung.',
    reference: 'QS. Ali ’Imran: 173',
  },
  {
    text: 'Tidak akan menimpa kami melainkan apa yang telah ditetapkan Allah bagi kami.',
    reference: 'QS. At-Taubah: 51',
  },
  {
    text: 'Sesungguhnya jika kamu bersyukur, niscaya Aku akan menambah (nikmat) kepadamu.',
    reference: 'QS. Ibrahim: 7',
  },
  {
    text: 'Siapa yang mengerjakan kebajikan, baik laki-laki maupun perempuan, sedangkan dia seorang mukmin, sungguh, Kami pasti akan berikan kepadanya kehidupan yang baik dan akan Kami beri balasan dengan pahala yang lebih baik daripada apa yang selalu mereka kerjakan.',
    reference: 'QS. An-Nahl: 97',
  },
  {
    text: 'Ya Tuhanku, tambahkanlah ilmu kepadaku.',
    reference: 'QS. Taha: 114',
  },
  {
    text: 'Orang-orang yang berusaha dengan sungguh-sungguh untuk (mencari keridaan) Kami benar-benar akan Kami tunjukkan kepada mereka jalan-jalan Kami.',
    reference: "QS. Al-'Ankabut: 69",
  },
  {
    text: 'Bertawakallah kepada Allah. Cukuplah Allah sebagai pemelihara.',
    reference: 'QS. Al-Ahzab: 3',
  },
  {
    text: 'Janganlah berputus asa dari rahmat Allah. Sesungguhnya Allah mengampuni dosa semuanya.',
    reference: 'QS. Az-Zumar: 53',
  },
  {
    text: 'Sesungguhnya yang paling mulia di antara kamu di sisi Allah adalah orang yang paling bertakwa.',
    reference: 'QS. Al-Hujurat: 13',
  },
  {
    text: 'Siapa yang bertawakal kepada Allah, niscaya Allah akan mencukupkan (keperluan)-nya.',
    reference: 'QS. At-Talaq: 3',
  },
  {
    text: 'Tuhanmu (Nabi Muhammad) tidak meninggalkan dan tidak (pula) membencimu.',
    reference: 'QS. Ad-Duha: 3',
  },
  {
    text: 'Sungguh, kelak (di akhirat nanti) Tuhanmu pasti memberikan karunia-Nya kepadamu sehingga engkau rida.',
    reference: 'QS. Ad-Duha: 5',
  },
];

export default function HomePage() {
  const { user, profile, profileError } = useAccount();
  const [today, setToday] = useState('');
  const [reminderIndex, setReminderIndex] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setToday(new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date()));
    }, 0);
    const reminderTimer = window.setTimeout(() => {
      const previousValue = window.sessionStorage.getItem('arah-reminder-index');
      const previousIndex = previousValue === null ? -1 : Number(previousValue);
      const nextIndex = Number.isInteger(previousIndex) &&
        previousIndex >= 0 &&
        previousIndex < dailyReminders.length
        ? (previousIndex + 1 + Math.floor(Math.random() * (dailyReminders.length - 1))) %
          dailyReminders.length
        : Math.floor(Math.random() * dailyReminders.length);
      window.sessionStorage.setItem('arah-reminder-index', String(nextIndex));
      setReminderIndex(nextIndex);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(reminderTimer);
    };
  }, []);

  return (
    <div className="page-stack">
      <section className="welcome-panel" data-scroll-reveal>
        <div>
          <p className="eyebrow">{today || '\u00a0'}</p>
          <h1>{user ? `Assalamu’alaikum, ${user.name || user.username}` : 'Assalamu’alaikum'}</h1>
          <p className="welcome-copy">
            Semoga hari ini dipenuhi ketenangan dan keberkahan.
          </p>
        </div>
        <span className="welcome-ornament" aria-hidden="true">
          <svg focusable="false" viewBox="0 0 24 24">
            <path d="M19.2 15.7A8.4 8.4 0 0 1 8.3 4.8 8.5 8.5 0 1 0 19.2 15.7Z" fill="currentColor" />
          </svg>
        </span>
      </section>

      <PrayerSchedule compact />

      {user ? (
        <section className="progress-panel" data-scroll-reveal>
          <div className="progress-heading">
            <div>
              <p className="eyebrow">Perjalanan ibadahmu</p>
              <h2>Progres harian</h2>
            </div>
            <div className="progress-stats">
              <div><strong>{profile?.streak.current_streak ?? '—'}</strong><span>hari beruntun</span></div>
              <div><strong>{profile?.points ?? '—'}</strong><span>poin terkumpul</span></div>
            </div>
          </div>
          {profileError && <p className="error-message" role="alert">{profileError}</p>}
          {profile && (
            <>
              <div className="mission-list">
                {profile.missions.map((mission) => (
                  <div className="mission-row" key={mission.code}>
                    <span className={`mission-check${mission.completed ? ' mission-check-done' : ''}`}>
                      {mission.completed ? '✓' : '·'}
                    </span>
                    <span className="mission-title">{mission.title}</span>
                    <span className="mission-reward">+{mission.rewardPoints} poin</span>
                    <span className="mission-state">{mission.completed ? 'Selesai' : 'Belum selesai'}</span>
                  </div>
                ))}
              </div>
              <div className="last-read-grid">
                <Link
                  className="last-read-card"
                  href={profile.reading?.last_surah_number
                    ? `/quran/${profile.reading.last_surah_number}`
                    : '/quran'}
                >
                  <span className="eyebrow">Bacaan Al-Qur’an terakhir</span>
                  <strong>{profile.reading?.last_surah_name ?? 'Mulai membaca surah'}</strong>
                  <span>
                    {profile.reading?.last_ayah_number
                      ? `Lanjutkan dari ayat ${profile.reading.last_ayah_number}`
                      : 'Pilih surah yang ingin dibaca'}
                  </span>
                </Link>
                <Link
                  className="last-read-card"
                  href={profile.reading?.last_dua_id ? `/doa/${profile.reading.last_dua_id}` : '/doa'}
                >
                  <span className="eyebrow">Doa terakhir dibaca</span>
                  <strong>{profile.reading?.last_dua_title ?? 'Temukan doa harian'}</strong>
                  <span>{profile.reading?.last_dua_id ? 'Buka daftar doa' : 'Pilih doa untuk dibaca'}</span>
                </Link>
              </div>
            </>
          )}
        </section>
      ) : (
        <section className="progress-panel guest-progress" data-scroll-reveal>
          <div>
            <p className="eyebrow">Simpan perjalananmu</p>
            <h2>Mulai kumpulkan progres ibadah</h2>
            <p>Masuk untuk menyimpan bacaan terakhir, menjaga streak, dan menyelesaikan misi harian.</p>
          </div>
          <Link className="primary-button" href="/login">Masuk atau daftar</Link>
        </section>
      )}

      <section className="section-block" data-scroll-reveal>
        <div className="section-heading">
          <div>
            <p className="eyebrow">Temukan ketenangan</p>
            <h2>Jelajahi ibadah</h2>
          </div>
        </div>
        <div className="shortcut-grid">
          {shortcuts.map((shortcut) => (
            <Link
              className={`shortcut-card shortcut-${shortcut.tone}`}
              data-scroll-reveal
              href={shortcut.href}
              key={shortcut.href}
            >
              <span className="shortcut-icon" aria-hidden="true">
                {shortcut.icon === 'quran' || shortcut.icon === 'prayer'
                  ? <FeatureIcon name={shortcut.icon} />
                  : shortcut.icon}
              </span>
              <span className="shortcut-title">{shortcut.title}</span>
              <span className="shortcut-description">{shortcut.description}</span>
              <span className="shortcut-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-busy={reminderIndex === null} className="verse-panel" data-scroll-reveal>
        <span className="verse-mark" aria-hidden="true">“</span>
        <div className="verse-content">
          <p className="eyebrow">Pengingat hari ini</p>
          <p className="verse-text">
            {reminderIndex === null ? '\u00a0' : `“${dailyReminders[reminderIndex].text}”`}
          </p>
          <p className="verse-reference">
            {reminderIndex === null ? '\u00a0' : dailyReminders[reminderIndex].reference}
          </p>
          <DailyReminderShare reminder={reminderIndex === null ? null : dailyReminders[reminderIndex]} />
        </div>
      </section>
    </div>
  );
}
