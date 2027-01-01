import { useEffect, useState, type RefObject } from 'react';
import { Platform, type View } from 'react-native';

export default function useWebKeyboardInset(
  container: RefObject<View | null>,
  expanded: boolean,
  viewportHeight: number
): number {
  const [inset, setInset] = useState(0);

  // Safari keeps the layout viewport tall while its keyboard covers the bottom.
  // Shrink this list to the visible viewport without changing the app shell.
  useEffect(() => {
    if (Platform.OS !== 'web' || !expanded || !window.visualViewport) {
      setInset(0);
      return;
    }
    const viewport = window.visualViewport;
    let active = true;
    const updateInset = () => {
      container.current?.measureInWindow((_x, y, _width, height) => {
        if (!active) return;
        setInset(
          viewport.scale === 1 ? Math.max(0, y + height - viewport.height - viewport.offsetTop) : 0
        );
      });
    };
    updateInset();
    viewport.addEventListener('resize', updateInset);
    viewport.addEventListener('scroll', updateInset);
    return () => {
      active = false;
      viewport.removeEventListener('resize', updateInset);
      viewport.removeEventListener('scroll', updateInset);
    };
  }, [container, expanded, viewportHeight]);

  return inset;
}
