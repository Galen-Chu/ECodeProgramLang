import { useLayoutEffect, useRef, type ReactNode } from 'react';

/** 內容比容器寬時等比縮小（例如手機卡片裡的長公式），避免被裁切或需要橫向捲動。 */
export function FitWidth({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const box = outer.current;
    const content = inner.current;
    if (!box || !content) return;
    const fit = () => {
      // offsetWidth 不受 transform 影響，重複計算不會越縮越小
      const ratio = box.clientWidth / content.offsetWidth;
      content.style.transform = ratio < 1 ? `scale(${ratio})` : '';
    };
    fit();
    if (typeof ResizeObserver === 'undefined') return;
    // 視窗改變或數學字型載入後，寬度會變
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} className="flex w-full justify-center overflow-hidden">
      <div ref={inner} className="max-w-none shrink-0">
        {children}
      </div>
    </div>
  );
}
