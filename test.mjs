import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const page = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const source = page.split('<script>')[1].split("mountKeyCards(document.querySelector")[0];
const {keyCard, mountKeyCards, spoken, updateOnline} = runInNewContext(source + ';({keyCard, mountKeyCards, spoken, updateOnline})');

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

function editor(write, onCard) {
  function node() {
    return {
      options: [], addEventListener(event, fn) { this[event] = fn; },
      appendChild(item) { this.options.push(item); },
      select() { this.selected = true; }, focus() { this.focused = true; }
    };
  }
  const controls = Object.fromEntries(['major','minor','signature','signs','major-line','minor-line',
    'status','manual','major-label','minor-label','spoken',
    'start','turn','exit','progress','question','answer','quiz','finder'].map(name => [name, node()]));
  const buttons = ['0','1','2','all'].map(k=>({...node(), dataset:{kcCopy:k}}));
  const root = {hidden:true, ownerDocument:{createElement: node}, querySelector: id=>controls[id.slice(4)],
    querySelectorAll: selector=>selector==='[data-kc-copy]'?buttons:[]};
  mountKeyCards(root, write, onCard);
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

test('a deck covers every signature once, conceals answers and returns to the chosen key', async () => {
  const copies = [];
  const {controls: c, buttons} = editor(async line => { copies.push(line); return 'clipboard'; });
  c.major.value = '-5';
  c.major.change();
  c.start.click();
  assert.ok(c.finder.hidden && !c.quiz.hidden && c.turn.focused);
  let previous = keyCard(-5).signature;
  for (let round = 0; round < 2; round++) {
    const seen = new Set();
    assert.notEqual(c.question.textContent, previous);
    for (let i = 1; i <= 15; i++) {
      assert.equal(c.progress.textContent, 'Card ' + i + ' of 15');
      assert.equal(c.turn.textContent, 'Reveal answer');
      assert.ok(c.answer.hidden && c.manual.hidden);
      assert.equal(c.spoken.textContent, '');
      assert.equal(c.status.textContent, '');
      await buttons[3].click();
      assert.equal(copies.length, 15 * round + i - 1);
      previous = c.question.textContent;
      seen.add(previous);
      c.turn.click();
      assert.equal(c.answer.hidden, false);
      const expected = keyCard(Number(c.signature.value));
      assert.equal(expected.signature, previous);
      assert.equal(c.spoken.textContent, spoken(expected.lines.join('. ')));
      await buttons[3].click();
      assert.equal(copies.at(-1), expected.lines.join('\n'));
      assert.equal(c.turn.textContent, i === 15 ? 'Shuffle again' : 'Next card');
      c.turn.click();
    }
    assert.equal(seen.size, 15);
  }
  c.exit.click();
  assert.ok(c.quiz.hidden && !c.finder.hidden && !c.answer.hidden && c.start.focused);
  assert.equal(c.major.value, '-5');
  assert.equal(c.spoken.textContent, spoken(keyCard(-5).lines.join('. ')));
});

test('changing practice cards clears a blocked selection and ignores pending writes', async () => {
  let finish;
  const {controls: c, buttons} = editor(() => new Promise(done => {finish = done;}));
  const pending = buttons[3].click();
  c.start.click();
  finish('manual');
  await pending;
  assert.ok(c.manual.hidden);
  c.turn.click();
  const denied = buttons[0].click();
  finish('manual');
  await denied;
  assert.ok(c.manual.selected && c.manual.value);
  c.turn.click();
  assert.ok(c.manual.hidden);
  assert.equal(c.manual.value, '');
  c.turn.click();
  const late = buttons[3].click();
  c.exit.click();
  finish('clipboard');
  await late;
  assert.equal(c.status.textContent, '');
  assert.equal(c.major.value, '3');
});

test('links preserve the displayed key or question without including the rest of the deck',()=>{
  const link={};
  const {controls:c}=editor(undefined,(kind,n)=>updateOnline(link,kind,n));
  const path='https://copysprig.com/music-symbols/#';
  for(let i=-7;i<=7;i++){
    c.signature.value=String(i);
    c.signature.change();
    const suffix=i<0?'flat':'sharp';
    const slug=i===0?'none':Math.abs(i)+'-'+suffix+(Math.abs(i)===1?'':'s');
    assert.equal(link.href,path+'key-'+slug);
  }
  c.start.click();
  const question=link.href;
  assert.ok(question.startsWith(path+'quiz-'));
  c.turn.click();
  assert.equal(link.href,question.replace('#quiz-','#key-'));
  c.exit.click();
  assert.equal(link.href,path+'key-7-sharps');
  assert.match(page,/id="kc-online"[^>]*rel="noreferrer"/);
});

test('treble edition keeps each of the 45 shared questions separate from its answer',()=>{
  const html=readFileSync(new URL('./treble.html',import.meta.url),'utf8');
  const js=html.split('<script>')[1].split('</script>')[0];
  const nodes={},location={hash:'#1-sharp-2'};
  const document={getElementById(id){return nodes[id]??={options:[],add(o){this.options.push(o)},focus(){},setAttribute(k,v){this[k]=v}}}};
  const window={addEventListener(k,fn){this[k]=fn}};
  const history={replaceState(a,b,h){location.hash=h}};
  function Option(label,value){this.label=label;this.value=value}
  const cards=runInNewContext(js+'\ncards',{document,window,location,history,Option});
  assert.equal(nodes.key.options.length,15);
  assert.equal(cards.length,45);
  assert.equal(nodes.result.textContent,'F sharp');
  const hashes=new Set();
  for(const c of cards){
    const hash='#'+c.slug+'-'+c.step;
    hashes.add(hash);
    location.hash=hash;
    window.hashchange();
    assert.equal(nodes.answer.hidden,true);
    assert.equal(nodes.staff.alt,c.alt);
    assert.match(nodes.staff.src,/^data:image\/png;base64,iVBOR/);
    nodes.flip.onclick();
    assert.equal(nodes.answer.hidden,false);
    assert.equal(nodes.result.textContent,c.answer);
    assert.equal(nodes.scales.href,'https://copysprig.com/music-symbols/#key-'+c.slug);
    assert.equal(location.hash,hash);
    nodes.next.onclick();
    assert.equal(nodes.answer.hidden,true);
    nodes.prev.onclick();
    assert.equal(location.hash,hash);
  }
  assert.equal(hashes.size,45);
  nodes.next.onclick();
  assert.equal(location.hash,'#1-sharp-1');
  location.hash='#unknown';
  window.hashchange();
  assert.equal(location.hash,'#1-sharp-1');
  assert.equal(nodes.answer.hidden,true);
  assert.doesNotMatch(html,/<audio|<video|<script src|\[sound:/);
});
