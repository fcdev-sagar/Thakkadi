/** Share cards for the court fee pages. Without these, the root layout's Karnataka text is used. */
export function courtFeeSocial(title: string, description: string, url: string) {
  return {
    openGraph: {
      type: 'website' as const,
      locale: 'en_IN',
      siteName: 'Thakkadi',
      title,
      description,
      url,
      images: [{ url: '/opengraph-image', width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image' as const, title, description, images: ['/opengraph-image'] },
  };
}
