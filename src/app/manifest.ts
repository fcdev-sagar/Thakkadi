import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Thakkadi — Legal Calculator Suite',
    short_name: 'Thakkadi',
    description:
      'Free, open-source Indian legal calculators: filing deadlines, court fees, stamp duty, consumer and DRT fees, and IPC to BNS. No login.',
    start_url: '/',
    display: 'standalone',
    theme_color: '#1D3558',
    background_color: '#FFFCF6',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
