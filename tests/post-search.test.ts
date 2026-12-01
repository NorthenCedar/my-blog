// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest';
import { buildPostSearchIndex, extractSnippet, initPostSearch } from '../src/scripts/post-search';

describe('文章页内搜索', () => {
  it('提取包含关键词的句子并在左右超出时自动加省略号', () => {
    const longText = '这是一段非常非常长的前导背景说明文字用来测试左侧截断，核心关键词 pivot 在中间位置，后面还有一段非常非常长的补充解释文字用来测试右侧截断。';
    const snip = extractSnippet(longText, 'PIVOT', 10);
    expect(snip).not.toBeNull();
    expect(snip!.match).toBe('pivot');
    expect(snip!.before.startsWith('…')).toBe(true);
    expect(snip!.after.endsWith('…')).toBe(true);

    const shortText = '短句里只有 size_t 一次。';
    const shortSnip = extractSnippet(shortText, 'size_t', 20);
    expect(shortSnip).toEqual({ before: '短句里只有 ', match: 'size_t', after: ' 一次。' });
  });

  it('列出所属目录与截断句，点击跳转到目标并自动展开折叠代码块', () => {
    document.body.innerHTML = `
      <aside class="post-search" data-post-search>
        <input data-post-search-input type="search" />
        <button data-post-search-clear type="button" hidden>×</button>
        <div class="post-search-drop" data-post-search-drop hidden>
          <p data-post-search-meta hidden></p>
          <div class="post-search-panel music-glass" data-post-search-panel hidden>
            <ol data-post-search-results hidden></ol>
          </div>
        </div>
      </aside>
      <div class="prose">
        <p>最开头的引子提到 pivot 概念。</p>
        <h2 id="sort">排序算法</h2>
        <h3 id="qs">快速排序</h3>
        <ul>
          <li>父项说明
            <ul><li>子项说明里也有 pivot 标杆。</li></ul>
          </li>
        </ul>
        <div class="code-holder">
          <div class="code-bar"><button class="code-fold-btn" aria-expanded="false">展开</button></div>
          <pre class="astro-code"><code><span class="line">int a = 1;</span><span class="code-rest" hidden><span class="line">int pivot = a[mid];</span></span></code></pre>
        </div>
      </div>
    `;

    const root = document.querySelector<HTMLElement>('[data-post-search]')!;
    const prose = document.querySelector<HTMLElement>('.prose')!;
    const foldBtn = document.querySelector<HTMLButtonElement>('.code-fold-btn')!;
    const foldClick = vi.fn(() => {
      foldBtn.setAttribute('aria-expanded', 'true');
      document.querySelector<HTMLElement>('.code-rest')!.hidden = false;
    });
    foldBtn.addEventListener('click', foldClick);

    const scrolled: Element[] = [];
    for (const el of prose.querySelectorAll('*')) {
      (el as HTMLElement).scrollIntoView = vi.fn(() => { scrolled.push(el); });
    }

    const index = buildPostSearchIndex(prose);
    // 父 li 不应重复吞入子 li 的文本
    expect(index.filter(item => item.text.includes('pivot'))).toHaveLength(3);

    const dispose = initPostSearch(root, prose);
    const input = root.querySelector<HTMLInputElement>('[data-post-search-input]')!;
    const meta = root.querySelector<HTMLElement>('[data-post-search-meta]')!;
    const list = root.querySelector<HTMLElement>('[data-post-search-results]')!;
    const clearBtn = root.querySelector<HTMLButtonElement>('[data-post-search-clear]')!;
    const panel = root.querySelector<HTMLElement>('[data-post-search-panel]')!;

    input.value = 'pivot';
    input.dispatchEvent(new Event('input'));

    expect(clearBtn.hidden).toBe(false);
    expect(panel.hidden).toBe(false);
    expect(meta.textContent).toBe('共 3 处匹配');
    const items = [...list.querySelectorAll<HTMLButtonElement>('.post-search-item')];
    expect(items).toHaveLength(3);
    expect(items.map(b => b.querySelector('.post-search-sec')!.textContent)).toEqual([
      '正文开头',
      '排序算法 / 快速排序',
      '排序算法 / 快速排序',
    ]);
    expect(items[1].querySelector('mark')!.textContent).toBe('pivot');

    // 点击折叠代码块里的那一条匹配：先展开代码块，再滚动并高亮
    items[2].click();
    expect(foldClick).toHaveBeenCalledTimes(1);
    expect(scrolled).toHaveLength(1);
    expect(scrolled[0].classList.contains('post-search-hit')).toBe(true);

    // 点击清空
    clearBtn.click();
    expect(input.value).toBe('');
    expect(panel.hidden).toBe(true);
    expect(list.hidden).toBe(true);
    expect(meta.hidden).toBe(true);
    dispose();
  });
});
