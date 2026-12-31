interface LineNotFoundProps {
  onBackToHub: () => void;
}

/** 網址指向不存在的路線（例如改名前的舊連結）時顯示，避免整頁空白。 */
export function LineNotFound({ onBackToHub }: LineNotFoundProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-8 text-center">
      <span className="text-5xl" aria-hidden="true">
        🚉
      </span>
      <h1 className="text-xl font-extrabold text-slate-900">找不到這條路線</h1>
      <p className="max-w-md text-sm text-slate-600">
        這個連結可能是舊網址，路線代號已經更新。請回車站首頁重新選擇路線，再更新書籤。
      </p>
      <button
        type="button"
        onClick={onBackToHub}
        className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-bold text-white hover:bg-slate-700"
      >
        返回車站
      </button>
    </main>
  );
}
