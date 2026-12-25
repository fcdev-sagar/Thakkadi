import Link from 'next/link';

interface PresetLinkProps {
  readonly href: string;
  readonly className?: string;
  readonly children: React.ReactNode;
}

/**
 * A link that may carry calculator values ("?...").
 * Those need a full page load: the script in <head> then moves the values out of the address before
 * analytics runs, and the calculator reads them as it starts. A client-side <Link> skips both.
 */
export default function PresetLink({ href, className, children }: PresetLinkProps) {
  if (href.includes('?')) return <a href={href} className={className}>{children}</a>;
  return <Link href={href} className={className}>{children}</Link>;
}
