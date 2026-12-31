const paths: Record<string, React.ReactNode> = {
  Instagram: <><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" /><circle cx="12" cy="12" r="4" /><path d="M16.9 7.1h.01" /></>,
  LinkedIn: <><path d="M6.5 10v8M6.5 6.4v.01M11 18v-8M11 13.4c0-2 1.3-3.4 3.2-3.4s3.3 1.3 3.3 3.6V18" /></>,
  YouTube: <><rect x="2.8" y="5.5" width="18.4" height="13" rx="3.6" /><path d="m10.3 9.3 4.6 2.7-4.6 2.7z" /></>,
};

export function SocialIcon({ name }: { name: string }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{paths[name]}</svg>;
}
