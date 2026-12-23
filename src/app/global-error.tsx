'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const digest =
    typeof error?.digest === 'string' && error.digest.trim()
      ? error.digest.trim()
      : null;

  return (
    <html lang="tr" className="dark">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0a0b0c',
          color: '#f0ede6',
          fontFamily:
            'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          padding: '24px',
        }}
      >
        <main
          style={{
            width: '100%',
            maxWidth: '520px',
            border: '1px solid rgba(240, 237, 230, 0.16)',
            backgroundColor: '#121316',
            borderRadius: '2px',
            padding: '32px',
          }}
        >
          <p
            style={{
              margin: 0,
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: '11px',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#ff4d00',
            }}
          >
            {'ERR // GLOBAL_BOUNDARY'}
          </p>
          <h1
            style={{
              margin: '14px 0 0',
              fontSize: '28px',
              lineHeight: 1.15,
              letterSpacing: '-0.03em',
              fontWeight: 600,
              color: '#f0ede6',
            }}
          >
            Beklenmeyen bir sistem hatası oluştu
          </h1>
          <p
            style={{
              margin: '12px 0 0',
              fontSize: '14px',
              lineHeight: 1.6,
              color: '#8a8984',
            }}
          >
            Uygulama geçici olarak yanıt veremedi. Sayfayı yeniden deneyebilir
            veya ana sayfaya dönebilirsiniz.
          </p>

          {digest ? (
            <p
              style={{
                margin: '18px 0 0',
                padding: '8px 10px',
                border: '1px solid rgba(240, 237, 230, 0.12)',
                backgroundColor: '#0a0b0c',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: '11px',
                color: '#8a8984',
              }}
            >
              {`REF: ${digest}`}
            </p>
          ) : null}

          <div
            style={{
              marginTop: '24px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
            }}
          >
            <button
              type="button"
              onClick={() => reset()}
              style={{
                cursor: 'pointer',
                borderRadius: '2px',
                border: '1px solid #ff4d00',
                backgroundColor: '#ff4d00',
                color: '#0a0b0c',
                padding: '10px 18px',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
              }}
            >
              Tekrar Dene
            </button>
            <button
              type="button"
              onClick={() => {
                window.location.assign('/');
              }}
              style={{
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                borderRadius: '2px',
                border: '1px solid rgba(240, 237, 230, 0.2)',
                backgroundColor: '#0a0b0c',
                color: '#f0ede6',
                padding: '10px 18px',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: '11px',
                fontWeight: 500,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
              }}
            >
              Ana Sayfa
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
