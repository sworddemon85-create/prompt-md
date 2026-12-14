const test = require("node:test");
const assert = require("node:assert");

const { parsePrompts, extractVars, render } = require("../lib");

test("parsePrompts 遇到未闭合的 --- 不应吞掉整个文档", () => {
  const md = [
    "---",
    "# 翻译助手",
    "把文本翻译成目标语言",
    "",
    "请翻译：{{text}}",
  ].join("\n");

  const { meta, prompts } = parsePrompts(md);
  assert.deepStrictEqual(meta, {});
  assert.strictEqual(prompts.length, 1);
  assert.strictEqual(prompts[0].name, "翻译助手");
  assert.strictEqual(prompts[0].template, "请翻译：{{text}}");
});

test("extractVars 同名变量既出现带默认值又出现无默认值时应标记为必填", () => {
  const tpl = "语言={{lang|Python}}；再次确认语言={{lang}}";
  const vars = extractVars(tpl);
  assert.strictEqual(vars.length, 1);
  assert.strictEqual(vars[0].name, "lang");
  assert.strictEqual(vars[0].hasDefault, false);
  assert.strictEqual(vars[0].defaultValue, "");

  assert.throws(() => render(tpl, {}), /缺少变量: lang/);
  assert.strictEqual(render(tpl, { lang: "Go" }), "语言=Go；再次确认语言=Go");
});
