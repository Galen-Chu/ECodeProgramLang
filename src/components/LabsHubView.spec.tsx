// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { LAB_TABS, type LabTabId } from '../utils/routes';
import { LabsHubView } from './LabsHubView';

afterEach(cleanup);

it.each(Object.keys(LAB_TABS) as LabTabId[])('實驗室 %s：標出目前分頁並顯示內容', async (tab) => {
  const onTabChange = vi.fn();
  const onBackToHub = vi.fn();
  await act(async () => {
    render(<LabsHubView tab={tab} onTabChange={onTabChange} onBackToHub={onBackToHub} />);
  });
  const buttons = within(screen.getByRole('navigation')).getAllByRole('button');
  expect(buttons).toHaveLength(Object.keys(LAB_TABS).length);
  expect(buttons.filter((b) => b.getAttribute('aria-current') === 'page')).toHaveLength(1);
  expect(buttons[Object.keys(LAB_TABS).indexOf(tab)].getAttribute('aria-current')).toBe('page');
  expect(screen.getByRole('main').textContent).not.toBe('');

  buttons.forEach((b) => fireEvent.click(b));
  expect(onTabChange.mock.calls.flat()).toEqual(Object.keys(LAB_TABS));
  fireEvent.click(screen.getByRole('button', { name: '返回車站' }));
  expect(onBackToHub).toHaveBeenCalledOnce();
});
