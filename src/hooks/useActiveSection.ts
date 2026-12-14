import {useEffect, useState} from 'react';

/** شناسهٔ بخشی که خط وسط صفحه را قطع می‌کند. */
export function useActiveSection(ids: readonly string[]): string | null {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (ids.length === 0) return;

    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      {rootMargin: '-38% 0px -52% 0px', threshold: [0, 0.25, 0.6]},
    );

    sections.forEach((section) => io.observe(section));
    return () => io.disconnect();
  }, [ids]);

  return active;
}
