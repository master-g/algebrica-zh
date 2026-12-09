function isElement(node, tagName) {
  return node?.type === 'element' && node.tagName === tagName;
}

function newSection(children) {
  return {
    type: 'element',
    tagName: 'section',
    properties: { className: ['article-section'] },
    children,
  };
}

/**
 * Give every Markdown level-two heading an independent article section.
 * Content before the first heading becomes its own lede section, otherwise it
 * sits directly in .article-content without the column width and typography
 * of .article-section. An empty lede produces no section.
 * MathJax's document-level companion style remains a sibling so section
 * spacing and borders do not treat it as article content; it only moves
 * itself and does not end the current section.
 */
export default function rehypeSectionizeAlgebrica() {
  return (tree) => {
    if (tree?.type !== 'root' || !Array.isArray(tree.children)) return;

    const lede = newSection([]);
    const children = [lede];
    let section = lede;

    for (const child of tree.children) {
      if (isElement(child, 'h2')) {
        section = newSection([child]);
        children.push(section);
      } else if (isElement(child, 'style')) {
        children.push(child);
      } else {
        section.children.push(child);
      }
    }

    tree.children = children.filter(
      (child) => child !== lede || lede.children.some((node) => node.type === 'element'),
    );
  };
}
