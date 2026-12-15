import { TabBar } from 'glisse';

const icons: Record<string, string> = {
  tempa: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  tempb: 'M10 3c1 7 2 8 8 9-6 1-7 2-8 9-1-7-2-8-8-9 6-1 7-2 8-9ZM19 2v6m-3-3h6m-3 11v4m-2-2h4',
  tempc: 'M3 5h4v15H3zM11 5v15m3-14 4-1 4 14-4 1z',
  tempd: 'M3 4h18v16H3zM3 9h18M10 9v11',
};

// Keep the existing Astro pages mounted so each card keeps its collapsed state.
function activatePage(value: string) {
  const slider = document.querySelector<HTMLElement>('[data-nexus-slider]');
  if (!slider) return;

  const nextIndex = Number(value);
  const directory = slider.closest('main');
  if (directory && directory.getBoundingClientRect().top < 0) {
    directory.scrollIntoView({ block: 'start' });
  }
  slider.style.transform = `translateX(-${nextIndex * 100}%)`;
  slider.querySelectorAll<HTMLElement>('[data-nexus-page]').forEach((page, index) => {
    page.inert = index !== nextIndex;
    page.setAttribute('aria-hidden', String(index !== nextIndex));
  });
}

type Tab = { id: string; label: string };

export default function NexusTabs({ tabs }: { tabs: Tab[] }) {
  return (
    <TabBar
      aria-label="Nexus sections"
      defaultValue="0"
      onValueChange={activatePage}
      items={tabs.map(({ id, label }, index) => ({
        value: String(index),
        label: (
          <span className="nexus-tab-label">
            {icons[id] && (
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d={icons[id]} />
              </svg>
            )}
            {label}
          </span>
        ),
      }))}
    />
  );
}
