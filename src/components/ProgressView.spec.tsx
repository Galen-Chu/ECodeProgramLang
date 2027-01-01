// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { normalizeProgress } from '../hooks/useProgress';
import { ProgressView } from './ProgressView';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function importFile(text: string, accept: boolean) {
  const alert = vi.fn();
  const confirm = vi.fn(() => accept);
  vi.stubGlobal('alert', alert);
  vi.stubGlobal('confirm', confirm);
  const onImport = vi.fn();
  const { container } = render(
    <ProgressView
      progress={normalizeProgress({})!}
      onBackToHub={vi.fn()}
      onSelectLine={vi.fn()}
      onSelectSymbol={vi.fn()}
      onReset={vi.fn()}
      onImport={onImport}
    />,
  );
  const input = container.querySelector('input[type="file"]')!;
  await act(async () => {
    fireEvent.change(input, { target: { files: [new File([text], 'backup.json')] } });
  });
  return { alert, confirm, onImport };
}

describe('匯入備份', () => {
  const backup = '{"xp":30,"practiceCounts":{"fol-and":1}}';

  it('確認後才覆蓋，並補齊缺少的欄位', async () => {
    const { onImport } = await importFile(backup, true);
    expect(onImport).toHaveBeenCalledWith(normalizeProgress(JSON.parse(backup)));
  });

  it('取消確認時不覆蓋', async () => {
    const { confirm, onImport } = await importFile(backup, false);
    expect(confirm).toHaveBeenCalledOnce();
    expect(onImport).not.toHaveBeenCalled();
  });

  it.each([
    ['{', /不是有效的 JSON/],
    ['{"name":"x"}', /格式不符/],
  ])('%s 不能匯入，並說明原因', async (text, message) => {
    const { alert, confirm, onImport } = await importFile(text, true);
    expect(alert).toHaveBeenCalledWith(expect.stringMatching(message));
    expect(confirm).not.toHaveBeenCalled();
    expect(onImport).not.toHaveBeenCalled();
  });
});
