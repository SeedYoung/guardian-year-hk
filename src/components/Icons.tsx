export function Icon({ name }: { name: 'star' | 'music' | 'muted' | 'menu' | 'close' | 'download' | 'butterfly' }) {
  const paths = {
    star: <path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z" />,
    music: <><path d="M9 17V5l11-2v12M9 8l11-2" /><ellipse cx="6" cy="18" rx="3" ry="2" /><ellipse cx="17" cy="16" rx="3" ry="2" /></>,
    muted: <><path d="M9 17V5l11-2v8" /><ellipse cx="6" cy="18" rx="3" ry="2" /><path d="m15 16 6 6m0-6-6 6" /></>,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    download: <><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" /></>,
    butterfly: <><path d="M12 7.4v9.2" /><path d="M12 9.2C9.6 4.4 3.2 3.8 3.2 8.4c0 3.4 4.4 5 8.8 6.6" /><path d="M12 9.2c2.4-4.8 8.8-5.4 8.8-.8 0 3.4-4.4 5-8.8 6.6" /><path d="M12 15.2c-1.9 2.7-4.6 3.7-4.6 5.6" /><path d="M12 15.2c1.9 2.7 4.6 3.7 4.6 5.6" /><path d="M10.4 6.4 8.9 4.7M13.6 6.4l1.5-1.7" /></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
