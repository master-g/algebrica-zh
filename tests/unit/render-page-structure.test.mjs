import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderPageMarkdown } from '../../src/pages/_render-page.mjs';

describe('renderPageMarkdown article structure', () => {
  it('wraps every level-two heading and its content in an article section', async () => {
    const html = await renderPageMarkdown(`## Introduction

First paragraph.

## Properties

Second paragraph.
`);

    const sections = html.match(/<section class="article-section">/g) || [];
    assert.equal(sections.length, 2);
    assert.match(
      html,
      /<section class="article-section"><h2[^>]*>Introduction<\/h2><aside class="article-outline"[^]*?<\/aside>\s*<p>First paragraph\.<\/p>\s*<\/section>/,
    );
    assert.match(
      html,
      /<aside class="article-outline" role="navigation"><strong>本页大纲<\/strong><ol><li><a href="#introduction">Introduction<\/a><\/li><li><a href="#properties">Properties<\/a><\/li><\/ol><\/aside>/,
    );
    assert.match(
      html,
      /<section class="article-section"><h2[^>]*>Properties<\/h2>\s*<p>Second paragraph\.<\/p>\s*<\/section>/,
    );
  });

  it('wraps prose before the first level-two heading in its own section', async () => {
    const html = await renderPageMarkdown(`Lede paragraph.

## Introduction

First paragraph.
`);

    assert.match(html, /^<section class="article-section"><p>Lede paragraph\.<\/p>\s*<\/section>/);
    assert.equal((html.match(/<section class="article-section">/g) || []).length, 2);
  });

  it('keeps the trailing MathJax companion style outside the themed sections', async () => {
    const html = await renderPageMarkdown(`## Formula

$x + y$
`);

    assert.match(html, /<\/section>\s*<style>/);
    assert.match(html, /<\/style>$/);
    assert.equal((html.match(/<section class="article-section">/g) || []).length, 1);
  });

  it('renders single-line $$ paragraphs as display math with equation tags', async () => {
    const html = await renderPageMarkdown(`## Formula

$$x + y \\tag{1}$$

The value $x + y$ and $$z$$ stay inline.
`);

    assert.match(
      html,
      /<mjx-container class="MathJax" jax="SVG" display="true" width="full"/,
    );
    assert.doesNotMatch(html, /<p class="standalone-math">/);
    assert.equal((html.match(/<mjx-container[^>]*display="true"/g) || []).length, 1);
  });

  it('keeps one copy of each MathJax glyph and every glyph reference resolvable', async () => {
    const html = await renderPageMarkdown(`## Formula

$x + x$ and $x$
`);

    const paths = [...html.matchAll(/<path id="([^"]+)" d="([^"]+)"/g)];
    const ids = paths.map((match) => match[1]);
    const shapes = paths.map((match) => match[2]);
    const refs = [...html.matchAll(/xlink:href="#([^"]+)"/g)].map((match) => match[1]);
    assert.ok(paths.length > 0);
    assert.equal(shapes.length, new Set(shapes).size);
    assert.ok(refs.every((ref) => ids.includes(ref)));
  });

  it('marks paragraph-only single-dollar math for display-style centering', async () => {
    const html = await renderPageMarkdown(`## Formula

$x + y$
`);

    assert.match(
      html,
      /<p class="standalone-math"><mjx-container class="MathJax" jax="SVG"[^>]*>/,
    );
  });

  it('copies each inline formula baseline shift onto its container for CSS alignment', async () => {
    const html = await renderPageMarkdown(`## Formula

Text $y^2$ and $$x$$ text.

$$
\\frac{a}{b}
$$
`);

    const inline = [...html.matchAll(
      /<mjx-container class="MathJax" jax="SVG" style="--mjx-va: ([-\d.]+ex)"><svg style="vertical-align: ([-\d.]+ex);/g,
    )];
    assert.ok(inline.length >= 1);
    for (const [, shift, svgShift] of inline) assert.equal(shift, svgShift);
    assert.doesNotMatch(html, /display="true"[^>]*--mjx-va/);
  });

  it('renders editorial supplements as semantic sidenotes', async () => {
    const html = await renderPageMarkdown(`## Definition

Main text.

> This is a supplement, not an attributed quotation.
`);

    assert.match(
      html,
      /<aside class="sidenote" role="note">\s*<p>This is a supplement, not an attributed quotation\.<\/p>\s*<\/aside>/,
    );
    assert.doesNotMatch(html, /<blockquote>/);
  });

  it('applies class wrappers to Markdown tables without leaking markers', async () => {
    const html = await renderPageMarkdown(`[class="table-1 -right"]
| 恒等式 | 结果 |
|---|---|
| $a^2-b^2$ | $(a-b)(a+b)$ |
[/class]
`);

    assert.match(html, /<div class="table-1 -right">\s*<table>/);
    assert.doesNotMatch(html, /\[\/?class/);
    assert.doesNotMatch(html, /<td>\[\/class\]<\/td>/);
  });

  it('keeps prose between a class marker and its table inside the wrapper', async () => {
    const html = await renderPageMarkdown(`[class="table-sign"]

下表给出符号变化。

| 区间 | 符号 |
|---|---|
| $x>0$ | $+$ |

[/class]
`);

    assert.match(
      html,
      /<div class="table-sign">\s*<p>下表给出符号变化。<\/p>\s*<table>/,
    );
    assert.doesNotMatch(html, /\[\/?class/);
  });

  it('renders intervals shortcodes as themed number-line tables without leaking markers', async () => {
    const html = await renderPageMarkdown(`[shortcode="intervals"]
|     | $a$ | $b$ |     |
|:----|-----|-----|-----|
|     | sign+l-in-o-h | sign+r-in-c |     |
[/shortcode]
`);

    assert.match(html, /<div class="table-intervals">\s*<table>/);
    assert.match(html, /<div class="sign-plus-left-in -open -highlight"><\/div>/);
    assert.match(html, /<div class="sign-plus-right-in -closed"><\/div>/);
    assert.match(html, /<tr><td align="left"><\/td><td><\/td><td><\/td><td><\/td><\/tr><\/tbody>/);
    assert.match(html, /<mjx-container[^>]*>[\s\S]*<\/mjx-container>/);
    assert.doesNotMatch(html, /\[\/?shortcode/);
    assert.doesNotMatch(html, /sign\+/);
  });

  it('renders adjacent interval signs from the same table cell as sibling elements', async () => {
    const html = await renderPageMarkdown(`[shortcode="intervals"]
|     | $0$ |     |
|:----|-----|-----|
|     | sign+r-o-h sign+l-o-h |     |
[/shortcode]
`);

    assert.match(
      html,
      /<td><div class="sign-plus-right -open -highlight"><\/div><div class="sign-plus-left -open -highlight"><\/div><\/td>/,
    );
  });

  it('accepts the upstream shorthand one-dash table delimiter', async () => {
    const html = await renderPageMarkdown(`[shortcode="intervals"]
| | $-5$ | $1$ | |
|-|---|---|---|
| | | sign+l-c-h | |
[/shortcode]
`);

    assert.match(html, /<div class="table-intervals">\s*<table>/);
    assert.match(html, /<div class="sign-plus-left -closed -highlight"><\/div>/);
    assert.doesNotMatch(html, /\[\/?shortcode|sign\+/);
  });

  it('does not let upstream multiline display math swallow a following shortcode', async () => {
    const html = await renderPageMarkdown(`$$\\begin{align}
x &< 1 \\\\
y &> 2
\\end{align}$$

[shortcode="intervals"]
| | $1$ | |
|-|---|---|
| | sign+l-c-h | |
[/shortcode]
`);

    assert.match(html, /<mjx-container class="MathJax" jax="SVG"/);
    assert.match(html, /<div class="table-intervals">\s*<table>/);
    assert.doesNotMatch(html, /\[\/?shortcode|sign\+/);
  });

  it('renders the upstream field_math alias as the same interval table structure', async () => {
    const html = await renderPageMarkdown(`[field_math]
| | $-4$ | $k^2-4$ | |
|---|---|---|---|
| | sign+l-in-c-h | sign+r-in-c-h | |
[/field_math]
`);

    assert.match(html, /<div class="table-intervals">\s*<table>/);
    assert.match(html, /<div class="sign-plus-left-in -closed -highlight"><\/div>/);
    assert.match(html, /<div class="sign-plus-right-in -closed -highlight"><\/div>/);
    assert.doesNotMatch(html, /\[\/?field_math|sign\+/);
  });

  it('keeps the positioning attributes MathJax puts on stretched delimiters', async () => {
    const html = await renderPageMarkdown(`## Matrix

$$
A = \\begin{pmatrix} a \\\\ b \\\\ c \\\\ d \\end{pmatrix}
$$
`);

    // 拉伸括号的中段是嵌套 <svg>,靠 x/y 落在上下两段之间;净化时剥掉就会断开。
    const nested = html.match(/<svg(?![^>]*role="img")[^>]*>/g) || [];
    assert.ok(nested.length > 0);
    for (const tag of nested) assert.match(tag, / y="/);
  });
});
