import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const page = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const source = page.split('<script>')[1].split("mountKeyCards(document.querySelector")[0];
const {keyCard, mountKeyCards, spoken} = runInNewContext(source + ';({keyCard, mountKeyCards, spoken})');

const majorNames = 'C♭ G♭ D♭ A♭ E♭ B♭ F C G D A E B F♯ C♯'.split(' ');
const minorNames = 'A♭ E♭ B♭ F C G D A E B F♯ C♯ G♯ D♯ A♯'.split(' ');
function pitch(note) {
  return ({C:0,D:2,E:4,F:5,G:7,A:9,B:11})[note[0]] +
    (note[1] === '♭' ? -1 : note[1] === '♯' ? 1 : 0);
}
test('fifteen distinct key pairs, correctly spelled major and natural minor scales', () => {
  for (let i = 0; i < majorNames.length; i++) {
    const c = keyCard(i - 7);
    assert.equal(c.major[0], majorNames[i]);
    assert.equal(c.minor[0], minorNames[i]);
    assert.equal(c.changes.length, Math.abs(i - 7));
    for (const [scale, steps] of [[c.major, [2,2,1,2,2,2,1]], [c.minor, [2,1,2,2,1,2,2]]]) {
      assert.equal(scale.length, 8);
      assert.equal(scale[0], scale[7]);
      assert.equal(new Set(Array.from(scale, note=>note[0])).size, 7);
      for (let j = 1; j < scale.length; j++)
        assert.equal((pitch(scale[j]) - pitch(scale[j - 1]) + 12) % 12, steps[j - 1]);
    }
    assert.doesNotMatch(spoken(c.lines.join(' ')), /[♯♭]/);
  }
  assert.equal(keyCard(7).major.join(' '), 'C♯ D♯ E♯ F♯ G♯ A♯ B♯ C♯');
  assert.equal(keyCard(-7).major.join(' '), 'C♭ D♭ E♭ F♭ G♭ A♭ B♭ C♭');
  assert.equal(keyCard(0).lines[0], 'No sharps or flats');
  assert.equal(keyCard(-1).signature, '1 flat');
  assert.equal(keyCard(1).signature, '1 sharp');
  for (const v of [-8, 8, null, 0.5, '7', NaN]) assert.throws(()=>keyCard(v), /-7 through 7/);
});

function editor(write) {
  function node() {
    return {
      options: [], addEventListener(event, fn) { this[event] = fn; },
      appendChild(item) { this.options.push(item); },
      select() { this.selected = true; }, focus() { this.focused = true; }
    };
  }
  const controls = Object.fromEntries(['major','minor','signature','signs','major-line','minor-line',
    'status','manual','major-label','minor-label','spoken'].map(name => [name, node()]));
  const buttons = ['0','1','2','all'].map(k=>({...node(), dataset:{kcCopy:k}}));
  const root = {hidden:true, ownerDocument:{createElement: node}, querySelector: id=>controls[id.slice(4)],
    querySelectorAll: selector=>selector==='[data-kc-copy]'?buttons:[]};
  mountKeyCards(root, write);
  return {root, controls, buttons};
}

test('each selector works in reverse and each copy action returns the exact requested text', async () => {
  const results = [];
  const {root, controls, buttons} = editor(async line=>{results.push(line);return 'clipboard';});
  assert.equal(root.hidden, false);
  const selectors = [controls.major, controls.minor, controls.signature];
  for (const select of selectors) {
    assert.equal(new Set(select.options.map(o=>o.textContent)).size, 15);
    for (const {value} of select.options) {
      select.value = value;
      select.change();
      assert.ok(selectors.every(s=>s.value===value));
      assert.equal(controls['major-line'].textContent, keyCard(Number(value)).major.join('  '));
      assert.doesNotMatch(controls.spoken.textContent, /[♯♭]/);
    }
  }
  controls.minor.value='-3';
  controls.minor.change();
  for (const button of buttons) await button.click();
  const lines=['3 flats · B♭ E♭ A♭','E♭ major · E♭ F G A♭ B♭ C D E♭','C natural minor · C D E♭ F G A♭ B♭ C'];
  assert.deepEqual(results,[...lines,lines.join('\n')]);
  assert.equal(controls.status.textContent, 'Card copied.');
});

test('blocked copies are selectable and late completions cannot confirm the wrong key', async () => {
  let finish;
  const {buttons,controls} = editor(()=>new Promise(resolve=>{finish=resolve;}));
  const old=buttons[3].click();
  controls.major.value='0';
  controls.major.change();
  finish('clipboard');
  await old;
  assert.equal(controls.status.textContent,'');
  const current=buttons[0].click();
  finish('manual');
  await current;
  assert.equal(controls.manual.value,'No sharps or flats');
  assert.ok(controls.manual.focused && controls.manual.selected);
  controls.signature.value='1';
  controls.signature.change();
  assert.ok(controls.manual.hidden);
  const denied = editor(()=>{throw Error('Denied');});
  await denied.buttons[1].click();
  assert.equal(denied.controls.manual.value,'A major · A B C♯ D E F♯ G♯ A');
});
