import { ImageResponse } from 'next/og'
import { profile } from '@/data/profile'

export const dynamic = 'force-static'

export function GET() {
  return new ImageResponse(
    <div
      style={{
        background: '#fbfcfd',
        color: '#0a0d12',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '80px 110px',
      }}
    >
      <div
        style={{
          fontSize: 20,
          fontWeight: 700,
          color: '#2563eb',
          letterSpacing: 4,
          marginBottom: 30,
        }}
      >
        {profile.field.toUpperCase()}
      </div>
      <div style={{ fontSize: 82, fontWeight: 600, letterSpacing: -4 }}>
        {profile.name}
      </div>
      <div
        style={{
          height: 1,
          width: '100%',
          background: '#e7eaee',
          marginTop: 44,
        }}
      />
      <div style={{ fontSize: 26, color: '#6a7280', marginTop: 28 }}>
        {`${profile.title} · ${profile.affiliation}`}
      </div>
    </div>,
    { width: 1200, height: 630 },
  )
}
