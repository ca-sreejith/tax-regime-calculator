// Presentation only: preserve exact numeric values, optional blanks and permitted losses.
const counts = new Set(['lightVehicleMonths','heavyVehicleTonMonths','maxVehicles']);
const signed = new Set(['netProfit','netProfitNew','stcg196','ltcg198','ltcg197Other','otherStcg']);
function rawText(value) {
  return String(value).trim().replace(/^(-?)₹\s*/, '$1').replace(/^₹\s*/, '');
}
export function parseCurrency(value) {
  const text=rawText(value);
  if(text==='') return 0;
  // Accept an unformatted number, Indian grouping or conventional thousands grouping.
  if(!/^-?(?:\d+|\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:,\d{3})+)(?:\.\d*)?$/.test(text)) return NaN;
  const n=Number(text.replace(/,/g,''));
  return Number.isFinite(n)&&Math.abs(n)<=Number.MAX_SAFE_INTEGER?n:NaN;
}
function formatAmount(value) {
  const text=rawText(value);
  if(text===''||text==='-') return text;
  // During editing commas may temporarily be displaced. Re-group digits without
  // changing the numeric magnitude; other malformed input remains invalid.
  if(!/^-?\d[\d,]*(?:\.\d*)?$/.test(text)) return value;
  const [whole,decimal]=text.replace(/,/g,'').split('.');
  const negative=whole.startsWith('-'), digits=negative?whole.slice(1):whole;
  const grouped=digits.length<=3?digits:digits.slice(0,-3).replace(/\B(?=(\d{2})+(?!\d))/g,',')+','+digits.slice(-3);
  return (negative?'-':'')+grouped+(decimal===undefined?'':'.'+decimal);
}
export function initializeCurrencyFields() {
  for(const el of document.querySelectorAll('input[type="number"]')) {
    if(counts.has(el.id)) continue;
    const wrapper=document.createElement('div');
    wrapper.className='currency-field';
    const symbol=document.createElement('span');
    symbol.className='currency-symbol';symbol.textContent='₹';symbol.setAttribute('aria-hidden','true');
    el.before(wrapper);wrapper.append(symbol,el);
    el.type='text';el.inputMode=signed.has(el.id)?'text':'decimal';
    el.dataset.currency='true';el.autocomplete='off';el.spellcheck=false;
    el.value=formatAmount(el.value);
    el.addEventListener('focus',()=>{if(el.value==='0')el.select();});
    el.addEventListener('input',event=>{
      const previous=el.value, caret=el.selectionStart;
      // Reject malformed pasted grouping rather than silently interpreting it.
      if(event.inputType==='insertFromPaste' && previous.includes(',') && !Number.isFinite(parseCurrency(previous))) return;
      const formatted=formatAmount(previous);
      if(formatted!==previous){
        const logical=previous.slice(0,caret??previous.length).replace(/[,₹\s]/g,'').length;
        el.value=formatted;
        let pos=0,seen=0;
        while(pos<formatted.length&&seen<logical){if(formatted[pos]!==',')seen++;pos++;}
        el.setSelectionRange(pos,pos);
      }
    });
    el.addEventListener('paste',event=>{
      if(!event.clipboardData)return;
      const pasted=event.clipboardData.getData('text');
      if(!pasted.includes(',')||Number.isFinite(parseCurrency(pasted)))return;
      event.preventDefault();
      el.value=pasted;
      el.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertFromPaste'}));
    });
    // Backspace/Delete at a grouping separator removes the adjacent digit, not
    // just a comma that would immediately be restored by formatting.
    el.addEventListener('keydown',event=>{
      const start=el.selectionStart,end=el.selectionEnd;
      if(start!==end||start===null)return;
      const back=event.key==='Backspace'&&el.value[start-1]===',';
      const del=event.key==='Delete'&&el.value[start]===',';
      if(!back&&!del)return;
      event.preventDefault();
      const from=back?Math.max(0,start-2):start;
      const to=back?start:start+2;
      el.setRangeText('',from,to,'start');
      el.dispatchEvent(new Event('input',{bubbles:true}));
    });
  }
}
