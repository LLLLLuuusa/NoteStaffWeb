import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('页面交互', () => {
  it('绘制输入的音符，并在切换谱号后重算位置', () => {
    render(<App />);
    expect(screen.getByText('上加四线')).toBeTruthy();
    expect(screen.getByText('上加二线之上的间')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '低音谱号' }));
    expect(screen.queryByText('上加四线')).toBeNull();
    expect(screen.getByText('上加十线')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('音符'), { target: { value: 'E4' } });
    fireEvent.click(screen.getByRole('button', { name: '绘制' }));
    expect(screen.getByText('上加二线')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '高音谱号' }));
    expect(screen.getByText('第一线')).toBeTruthy();
  });

  it('无法识别的记号不会替换当前谱面', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('音符'), { target: { value: 'H4' } });
    fireEvent.click(screen.getByRole('button', { name: '绘制' }));
    expect(screen.getByRole('alert').textContent).toContain('H4');
    expect(screen.getByText('下加一线')).toBeTruthy();
  });

  it('示例按钮同时更换谱号和音符', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '低音加线' }));
    expect(screen.getByRole('button', { name: '低音谱号' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText('下加二线')).toBeTruthy();
    expect(screen.getByText('下加二线下方的间')).toBeTruthy();
  });
});
