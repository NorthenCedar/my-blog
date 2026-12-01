import { existsSync, readFileSync } from 'node:fs';
import { Window } from 'happy-dom';
import { expect, it, vi } from 'vitest';

it('文章长代码默认露出六行，能展开和收回，复制仍包含全部源码', async () => {
  const win = new Window();
  const { document } = win;
  const writeText = vi.fn(async (_text: string) => {});
  const lines = ['第一行', '', '  第三行', '第四行', '第五行', '第六行', '    第七行', '第八行'];
  const block = (body: string[]) => '<pre class="astro-code" data-language="text"><code>'
    + body.map(line => `<span class="line"><span>${line}</span></span>`).join('\n') + '</code></pre>';
  document.body.innerHTML = '<article class="post-body"><div class="prose">'
    + block(lines) + block(lines.slice(0, 6)) + block(lines) + '</div></article>'
    + block(lines);
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', document);
  vi.stubGlobal('navigator', { clipboard: { writeText } });

  try {
    await import('../src/scripts/copy-code');
    const holders = [...document.querySelectorAll('.post-body .code-holder')];
    const [long, short, other] = holders;
    const toggle = long.querySelector('button[aria-expanded]')!;
    const rest = document.getElementById(toggle.getAttribute('aria-controls')!)!;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.textContent).toBe('展开');
    expect(document.querySelectorAll('.code-holder')).toHaveLength(3);
    expect(rest.hidden).toBe(true);
    expect([...long.querySelectorAll('.line')].filter(line => !line.closest('[hidden]'))
      .map(line => line.textContent)).toEqual(lines.slice(0, 6));
    expect(short.querySelector('button[aria-expanded]')).toBeNull();
    expect(other.querySelector('button[aria-expanded]')?.getAttribute('aria-controls')).not.toBe(rest.id);

    long.querySelector<HTMLButtonElement>('.copy-btn')!.click();
    expect(writeText).toHaveBeenCalledWith(lines.join('\n'));
    expect(long.querySelector('.code-download-btn')).not.toBeNull();
    expect(short.querySelector('.code-download-btn')).not.toBeNull();
    toggle.click();
    expect(rest.hidden).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.textContent).toBe('收起');
    expect(long.querySelector('code')?.textContent).toBe(lines.join('\n'));
    expect(other.querySelector('button[aria-expanded]')?.getAttribute('aria-expanded')).toBe('false');
    toggle.click();
    expect(rest.hidden).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.textContent).toBe('展开');

    const animated = other.querySelector('pre')!;
    const animatedToggle = other.querySelector('button[aria-expanded]')!;
    const animatedRest = document.getElementById(animatedToggle.getAttribute('aria-controls')!)!;
    let inFlightHeight: number | undefined;
    const motions: { onfinish: (() => void) | null; cancel: () => void }[] = [];
    const animate = vi.fn((_frames: { height: string[] }) => {
      const motion = { onfinish: null, cancel: () => { inFlightHeight = undefined; } };
      motions.push(motion);
      return motion;
    });
    Object.defineProperty(animated, 'offsetHeight', { get: () => inFlightHeight ?? (animatedRest.hidden ? 100 : 220) });
    Object.defineProperty(animated, 'animate', { value: animate });

    animatedToggle.click();
    expect(animate.mock.calls[0][0].height).toEqual(['100px', '220px']);
    inFlightHeight = 150;
    animatedToggle.click();
    expect(animate.mock.calls[1][0].height).toEqual(['150px', '100px']);
    expect(animatedRest.hidden).toBe(false);
    expect(animatedRest.inert).toBe(true);
    motions[0].onfinish?.();
    expect(animatedRest.hidden).toBe(false);
    motions[1].onfinish?.();
    expect(animatedRest.hidden).toBe(true);
  } finally {
    await win.happyDOM.close();
    vi.unstubAllGlobals();
  }
});

it('代码块行距不再被 .line display:block 翻倍，且产物 C 代码按 IDE 作用域分色', () => {
  const prose = readFileSync('src/styles/prose.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, ' ');
  expect(prose, '.astro-code .line 不得设为 display:block，否则会与 Shiki 换行符叠出双倍行距')
    .not.toMatch(/\.astro-code\s+\.line\s*\{[^}]*display\s*:\s*block/);
  expect(prose).toMatch(/\.astro-code\s*\{[^}]*line-height\s*:\s*1\.5\b/);
  expect(prose, '展开按钮需用 .code-bar .code-fold-btn 盖过 32px 固定圆圈宽度并留出右侧间距')
    .toMatch(/\.code-bar\s+\.code-fold-btn\s*\{[^}]*inline-size\s*:\s*auto[^}]*margin-inline-end/);

  if (!existsSync('dist/posts/my-c-note/index.html')) return;
  const html = readFileSync('dist/posts/my-c-note/index.html', 'utf8');
  expect(html, '控制流/预处理应使用 --astro-code-token-control').toContain('var(--astro-code-token-control)');
  expect(html, '基础类型与修饰符应使用 --astro-code-token-type').toContain('var(--astro-code-token-type)');
  expect(html, '函数名应使用 --astro-code-token-function').toContain('var(--astro-code-token-function)');
  expect(html, '字符串与头文件应使用 --astro-code-token-string').toContain('var(--astro-code-token-string)');
  expect(html, '数字字面量应使用 --astro-code-token-number').toContain('var(--astro-code-token-number)');
  expect(html, '注释应使用 --astro-code-token-comment').toContain('var(--astro-code-token-comment)');
});
