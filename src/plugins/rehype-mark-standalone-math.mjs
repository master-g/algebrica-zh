function meaningfulChildren(node) {
  return node.children.filter(
    (child) => child.type !== 'text' || child.value.trim() !== '',
  );
}

const VERTICAL_ALIGN = /vertical-align:\s*([^;]+)/;

/*
 * 行内公式在 site.css 里是可横向滚动的 inline-block（手机上容纳宽公式）。
 * 滚动盒的基线是它的底边，SVG 自带的 vertical-align 因此失效，公式整体比文字
 * 低 3–4px。把 SVG 的偏移抄到容器的 --mjx-va 上，由 CSS 让容器按它对齐基线。
 */
function exposeBaselineShift(container) {
  if (container.properties.display === 'true') return;
  const svg = container.children.find(
    (child) => child.type === 'element' && child.tagName === 'svg',
  );
  const shift = String(svg?.properties?.style ?? '').match(VERTICAL_ALIGN)?.[1].trim();
  if (!shift) return;
  const style = container.properties.style ? `${container.properties.style}; ` : '';
  container.properties.style = `${style}--mjx-va: ${shift}`;
}

function visit(node) {
  if (node?.type !== 'element' && node?.type !== 'root') return;

  if (node.type === 'element' && node.tagName === 'mjx-container') {
    exposeBaselineShift(node);
    return;
  }

  if (node.type === 'element' && node.tagName === 'p') {
    const children = meaningfulChildren(node);
    if (
      children.length === 1
      && children[0].type === 'element'
      && children[0].tagName === 'mjx-container'
    ) {
      const className = node.properties.className ?? [];
      node.properties.className = [...className, 'standalone-math'];
    }
  }

  for (const child of node.children ?? []) visit(child);
}

/**
 * Mark paragraphs whose only meaningful content is MathJax output, and expose
 * each inline formula's baseline shift to CSS as --mjx-va.
 */
export default function rehypeMarkStandaloneMath() {
  return visit;
}
