import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export default function PrivacyDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [portalReady, setPortalReady] = useState(false);

  useEffect(() => setPortalReady(true), []);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <>
      <button className="footer-link" onClick={() => setIsOpen(true)} type="button">
        Kebijakan privasi
      </button>
      {isOpen && portalReady && createPortal(
        <div
          className="privacy-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <section
            aria-labelledby="privacy-dialog-title"
            aria-modal="true"
            className="privacy-dialog"
            role="dialog"
          >
            <header className="privacy-dialog-header">
              <h2 id="privacy-dialog-title">Privasi dan keamanan</h2>
              <button
                aria-label="Tutup kebijakan privasi"
                autoFocus
                className="privacy-dialog-close"
                onClick={() => setIsOpen(false)}
                type="button"
              >
                ×
              </button>
            </header>
            <div className="privacy-dialog-content">
              <p>
                Arah menggunakan data akun untuk menyediakan fitur masuk, menyimpan bacaan,
                bookmark, dan progres ibadah Anda.
              </p>
              <h3>Data yang digunakan</h3>
              <ul>
                <li>Nama pengguna dan nama tampilan untuk mengenali akun Anda.</li>
                <li>
                  Kata sandi disimpan sebagai hash satu arah; kata sandi asli
                  tidak disimpan dalam bentuk teks.
                </li>
                <li>
                  Surah dan doa terakhir dibaca, bookmark beserta kategorinya, streak,
                  misi harian, dan poin untuk menyimpan progres akun.
                </li>
                <li>
                  Sesi masuk memakai cookie HttpOnly yang berlaku hingga tujuh hari dan
                  digunakan untuk mengakses fitur akun.
                </li>
              </ul>
              <h3>Penggunaan dan perlindungan</h3>
              <ul>
                <li>Data akun digunakan untuk menjalankan fitur-fitur tersebut, bukan untuk ditampilkan kepada pengguna lain.</li>
                <li>Jangan bagikan kata sandi atau informasi akun kepada orang lain.</li>
                <li>
                  Gambar pengingat hanya berisi kutipan dan referensinya; informasi akun
                  tidak disertakan saat Anda membagikannya.
                </li>
              </ul>
              <p className="privacy-dialog-note">
                Data disimpan agar progres akun dapat digunakan kembali. Fitur penghapusan
                akun mandiri belum tersedia. Jangan kirim kata sandi atau data pribadi
                melalui kanal publik, termasuk issue repositori.
              </p>
            </div>
            <footer className="privacy-dialog-actions">
              <button className="primary-button" onClick={() => setIsOpen(false)} type="button">
                Tutup
              </button>
            </footer>
          </section>
        </div>,
        document.body,
      )}
    </>
  );
}
