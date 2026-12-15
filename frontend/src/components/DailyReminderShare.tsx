import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

type ImageFormat = 'story' | 'square' | 'landscape';

interface Reminder {
  text: string;
  reference: string;
}

const imageFormats: { key: ImageFormat; label: string; width: number; height: number }[] = [
  { key: 'story', label: 'Story · 9:16', width: 1080, height: 1920 },
  { key: 'square', label: 'Persegi · 1:1', width: 1080, height: 1080 },
  { key: 'landscape', label: 'Lanskap · 16:9', width: 1920, height: 1080 },
];

function drawWrappedText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';

  words.forEach((word) => {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  });
  if (line) lines.push(line);

  const firstLineY = y - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((lineText, index) => context.fillText(lineText, x, firstLineY + index * lineHeight));
  return lines.length;
}

function renderReminder(canvas: HTMLCanvasElement, reminder: Reminder, format: ImageFormat) {
  const selectedFormat = imageFormats.find((item) => item.key === format) ?? imageFormats[0];
  const { width, height } = selectedFormat;
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d');
  if (!context) throw new Error('Browser tidak dapat membuat gambar pengingat.');

  const gradient = context.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, '#173f34');
  gradient.addColorStop(0.55, '#245c49');
  gradient.addColorStop(1, '#3f7359');
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);

  context.save();
  context.globalAlpha = 0.13;
  context.strokeStyle = '#e5c994';
  context.lineWidth = Math.max(2, width / 540);
  const step = Math.max(38, width / 24);
  for (let x = 0; x <= width; x += step) {
    for (let y = 0; y <= height; y += step) {
      context.beginPath();
      context.arc(x, y, Math.max(2, width / 420), 0, Math.PI * 2);
      context.stroke();
    }
  }
  context.restore();

  const isLandscape = width > height;
  const inset = width * (isLandscape ? 0.1 : 0.11);
  const contentWidth = width - inset * 2;
  const centerY = height / 2;
  const labelSize = Math.max(22, Math.round(width * 0.022));
  const quoteSize = Math.max(40, Math.round(width * (isLandscape ? 0.047 : 0.052)));
  const lineHeight = quoteSize * 1.42;
  const quote = `“${reminder.text}”`;

  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = '#e8d2a4';
  context.font = `600 ${labelSize}px Arial, sans-serif`;
  context.fillText('PENGINGAT HARI INI', width / 2, centerY - height * 0.2);

  context.fillStyle = '#fbf7eb';
  context.font = `500 ${quoteSize}px Georgia, serif`;
  const lineCount = drawWrappedText(context, quote, width / 2, centerY, contentWidth, lineHeight);
  const quoteBottom = centerY + (lineCount - 1) * lineHeight / 2;
  const referenceY = quoteBottom + lineHeight * 1.65;

  context.fillStyle = '#e8d2a4';
  context.font = `600 ${labelSize}px Arial, sans-serif`;
  context.fillText(reminder.reference, width / 2, referenceY);

  const dividerY = height - height * 0.16;
  context.strokeStyle = 'rgba(232, 210, 164, 0.5)';
  context.lineWidth = Math.max(1, width / 1080);
  context.beginPath();
  context.moveTo(width / 2 - width * 0.12, dividerY);
  context.lineTo(width / 2 + width * 0.12, dividerY);
  context.stroke();

  context.fillStyle = 'rgba(251, 247, 235, 0.82)';
  context.font = `500 ${Math.max(20, Math.round(width * 0.019))}px Arial, sans-serif`;
  context.fillText('Arah · Temukan ketenangan setiap hari', width / 2, dividerY + labelSize * 1.5);
}

export default function DailyReminderShare({ reminder }: { reminder: Reminder | null }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [format, setFormat] = useState<ImageFormat>('story');
  const [error, setError] = useState('');
  const [busyAction, setBusyAction] = useState<'share' | 'download' | null>(null);
  const [portalReady, setPortalReady] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => setPortalReady(true), []);

  useEffect(() => {
    if (!isOpen || !reminder || !canvasRef.current) return;
    let cancelled = false;
    setImageFile(null);
    setError('');
    try {
      const canvas = canvasRef.current;
      renderReminder(canvas, reminder, format);
      canvas.toBlob((blob) => {
        if (cancelled) return;
        if (!blob) {
          setError('Gambar tidak berhasil dibuat. Coba lagi.');
          return;
        }
        try {
          setImageFile(new File([blob], `arah-pengingat-${format}.png`, { type: 'image/png' }));
        } catch (fileError) {
          setError(fileError instanceof Error ? fileError.message : 'File gambar tidak dapat disiapkan.');
        }
      }, 'image/png');
    } catch (renderError) {
      setError(renderError instanceof Error ? renderError.message : 'Gambar tidak dapat dibuat.');
    }
    return () => {
      cancelled = true;
    };
  }, [format, isOpen, reminder]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  function downloadImage() {
    setBusyAction('download');
    setError('');
    try {
      if (!imageFile) throw new Error('Gambar masih disiapkan. Coba lagi sebentar.');
      const url = URL.createObjectURL(imageFile);
      const link = document.createElement('a');
      link.href = url;
      link.download = imageFile.name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (downloadError) {
      setError(downloadError instanceof Error ? downloadError.message : 'Gambar tidak dapat diunduh.');
    } finally {
      setBusyAction(null);
    }
  }

  async function shareImage() {
    setBusyAction('share');
    setError('');
    try {
      if (!navigator.share) {
        throw new Error('Browser ini tidak mendukung fitur berbagi. Unduh PNG untuk membagikannya secara manual.');
      }
      if (!imageFile) throw new Error('Gambar masih disiapkan. Coba lagi sebentar.');
      if (!navigator.canShare?.({ files: [imageFile] })) {
        throw new Error('Browser ini tidak mendukung berbagi file. Unduh PNG untuk membagikannya secara manual.');
      }
      await navigator.share({ files: [imageFile], title: 'Pengingat hari ini' });
    } catch (shareError) {
      if (shareError instanceof DOMException && shareError.name === 'AbortError') return;
      setError(shareError instanceof Error ? shareError.message : 'Gambar tidak dapat dibagikan.');
    } finally {
      setBusyAction(null);
    }
  }

  function openShareDialog() {
    setImageFile(null);
    setError('');
    setIsOpen(true);
  }

  if (!reminder) return null;

  return (
    <>
      <button className="secondary-button reminder-share-trigger" onClick={openShareDialog} type="button">
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24">
          <path d="m8.6 12 6.8-3.8m-6.8 7.6 6.8 3.8" />
          <circle cx="6.5" cy="12" r="2.5" />
          <circle cx="17.5" cy="6" r="2.5" />
          <circle cx="17.5" cy="18" r="2.5" />
        </svg>
        Bagikan pengingat
      </button>
      {isOpen && portalReady && createPortal(
        <div className="reminder-share-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsOpen(false);
        }}>
          <section aria-labelledby="reminder-share-title" aria-modal="true" className="reminder-share-dialog" role="dialog">
            <div className="reminder-share-heading">
              <div>
                <h2 id="reminder-share-title">Bagikan pengingat hari ini</h2>
              </div>
              <button aria-label="Tutup" autoFocus className="icon-button" onClick={() => setIsOpen(false)} type="button">×</button>
            </div>
            <div className="reminder-share-formats" aria-label="Pilih ukuran gambar">
              {imageFormats.map((item) => (
                <button
                  aria-pressed={format === item.key}
                  className={`reminder-format-button${format === item.key ? ' reminder-format-active' : ''}`}
                  key={item.key}
                  onClick={() => {
                    setImageFile(null);
                    setFormat(item.key);
                  }}
                  type="button"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className={`reminder-share-preview reminder-preview-${format}`}>
              <canvas aria-label={`Pratinjau gambar pengingat, ${imageFormats.find((item) => item.key === format)?.label}`} ref={canvasRef} />
            </div>
            {error && <p className="error-message" role="alert">{error}</p>}
            <div className="reminder-share-actions">
              <button className="secondary-button" onClick={() => setIsOpen(false)} type="button">Tutup</button>
              <button className="secondary-button" disabled={busyAction !== null || !imageFile} onClick={downloadImage} type="button">
                {busyAction === 'download' ? 'Mengunduh…' : imageFile ? 'Unduh PNG' : 'Menyiapkan gambar…'}
              </button>
              <button className="primary-button" disabled={busyAction !== null || !imageFile} onClick={shareImage} type="button">
                {busyAction === 'share' ? 'Menyiapkan…' : 'Bagikan'}
              </button>
            </div>
          </section>
        </div>,
        document.body,
      )}
    </>
  );
}
