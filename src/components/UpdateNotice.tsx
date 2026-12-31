import { useState, useSyncExternalStore } from 'react';
import { applyUpdate, isUpdateReady, subscribeUpdate } from '../utils/serviceWorker';

export function UpdateNotice() {
  const ready = useSyncExternalStore(subscribeUpdate, isUpdateReady);
  const [dismissed, setDismissed] = useState(false);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center p-4">
      {ready && !dismissed && (
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm text-white shadow-lg">
          <span className="font-bold">新版內容已下載</span>
          <button
            type="button"
            onClick={applyUpdate}
            className="rounded-xl bg-white px-3 py-1.5 font-bold text-slate-900 hover:bg-slate-200"
          >
            立即更新
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="rounded-xl px-3 py-1.5 font-bold text-white hover:bg-slate-700"
          >
            稍後
          </button>
        </div>
      )}
    </div>
  );
}
