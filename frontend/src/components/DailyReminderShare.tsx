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
  const [busy, setBusy] = useState(false);
  const [portalReady, setPortalReady] = useState(false);

  useEffect(() => setPortalReady(true), []);

  useEffect(() => {
    if (!isOpen || !reminder || !canvasRef.current) return;
    try {
      renderReminder(canvasRef.current, reminder, format);
      setError('');
    } catch (renderError) {
      setError(renderError instanceof Error ? renderError.message : 'Gambar tidak dapat dibuat.');
    }
  }, [format, isOpen, reminder]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  async function getImageFile() {
    const canvas = canvasRef.current;
    if (!canvas) throw new Error('Pratinjau gambar belum siap.');
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((result) => {
        if (result) resolve(result);
        else reject(new Error('Gambar tidak berhasil dibuat. Coba lagi.'));
      }, 'image/png');
    });
    const name = `arah-pengingat-${format}.png`;
    return new File([blob], name, { type: 'image/png' });
  }

  async function shareImage() {
    setBusy(true);
    setError('');
    try {
      const file = await getImageFile();
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Pengingat hari ini' });
      } else {
        const url = URL.createObjectURL(file);
        const link = document.createElement('a');
        link.href = url;
        link.download = file.name;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch (shareError) {
      if (shareError instanceof DOMException && shareError.name === 'AbortError') return;
      setError(shareError instanceof Error ? shareError.message : 'Gambar tidak dapat dibagikan.');
    } finally {
      setBusy(false);
    }
  }

  if (!reminder) return null;

  return (
    <>
      <button className="secondary-button reminder-share-trigger" onClick={() => setIsOpen(true)} type="button">
        <span aria-hidden="true">↗</span> Bagikan pengingat
      </button>
      {isOpen && portalReady && createPortal(
        <div className="reminder-share-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsOpen(false);
        }}>
          <section aria-labelledby="reminder-share-title" aria-modal="true" className="reminder-share-dialog" role="dialog">
            <div className="reminder-share-heading">
              <div>
                <p className="eyebrow">Simpan sebagai gambar</p>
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
                  onClick={() => setFormat(item.key)}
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
              <button className="primary-button" disabled={busy || Boolean(error)} onClick={shareImage} type="button">
                {busy ? 'Menyiapkan gambar…' : 'Bagikan / unduh PNG'}
              </button>
            </div>
          </section>
        </div>,
        document.body,
      )}
    </>
  );
}
