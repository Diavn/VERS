(() => {
'use strict';
const form=document.getElementById('inquiry-form');
if(!form)return;
const checks=[...document.querySelectorAll('.service-grid input[data-code]')];
const list=document.getElementById('selected-services'), undecided=document.getElementById('undecided'), submit=document.getElementById('vers-submit'), status=document.getElementById('intake-status'), dock=document.getElementById('selection-dock'), phone=form.elements.phone;
const lang=()=>document.documentElement.lang==='en'?'en':'vi';
const tr=(vi,en)=>lang()==='vi'?vi:en;
const selected=()=>checks.filter(c=>c.checked);
const price=rows=>rows.reduce((a,c)=>a+Number(c.dataset.price),0);
const amount=rows=>price(rows).toLocaleString(lang()==='vi'?'vi-VN':'en-US')+' Ngọc';
const clearStatus=()=>{status.textContent='';phone.setCustomValidity('');};
function update(){
 const rows=selected();
 if(rows.length)undecided.checked=false;
 document.getElementById('codes').value=rows.map(c=>c.dataset.code).join(', ');
 list.replaceChildren();
 if(!rows.length){const li=document.createElement('li');li.textContent=tr('Chưa chọn dịch vụ.','No services selected.');list.append(li);}
 for(const c of rows){
   const li=document.createElement('li'), txt=document.createElement('span'), button=document.createElement('button');
   const title=c.closest('article').querySelector('h3 span[lang="'+lang()+'"]').textContent;
   txt.textContent=c.dataset.code+' · '+title;
   button.type='button';button.textContent='×';button.setAttribute('aria-label',tr('Bỏ chọn ','Remove ')+c.dataset.code);
   button.addEventListener('click',()=>{c.checked=false;c.dispatchEvent(new Event('change',{bubbles:true}));});
   li.append(txt,button);list.append(li);
 }
 document.getElementById('form-total').textContent=tr('Tổng dự kiến: ','Indicative total: ')+amount(rows);
 document.getElementById('dock-summary').textContent=rows.length+tr(' dịch vụ đã chọn',' selected services');
 document.getElementById('dock-total').textContent=amount(rows);
 dock.hidden=!rows.length;
 form.querySelectorAll('option[data-vi]').forEach(o=>o.textContent=o.dataset[lang()]);
 const fallback=new URL('https://diavn.github.io/truongchuyen/lienhe/');fallback.searchParams.set('service','OTHER');fallback.searchParams.set('topic','VERS-SERVICE');fallback.searchParams.set('lang',lang());fallback.searchParams.set('vers_codes',rows.length?rows.map(c=>c.dataset.code).join(', '):'UNDECIDED');fallback.hash='inquiry';document.getElementById('crm-fallback').href=fallback.href;
 form.elements.page_language.value=lang();
 form.elements._next.value='https://diavn.github.io/truongchuyen/lienhe/thanks.html?lang='+lang();
}
checks.forEach(c=>c.addEventListener('change',()=>{clearStatus();update();}));
document.getElementById('clear').addEventListener('click',()=>{clearStatus();update();});
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{clearStatus();update();}));
undecided.addEventListener('change',()=>{if(undecided.checked){checks.forEach(c=>c.checked=false);document.getElementById('clear').click();undecided.checked=true;}clearStatus();update();});
phone.addEventListener('input',clearStatus);
const uuid=()=>crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(Number(c)^crypto.getRandomValues(new Uint8Array(1))[0]&15>>Number(c)/4).toString(16));
if(window.crypto&&(crypto.randomUUID||crypto.getRandomValues)){form.elements.request_id.value=uuid();submit.disabled=false;}
form.addEventListener('submit',e=>{
 if(submit.disabled){e.preventDefault();return;}
 const rows=selected();
 const digits=phone.value.replace(/\D/g,'');
 if(!/^\+?[0-9 ().-]+$/.test(phone.value.trim())||digits.length<7||digits.length>15){e.preventDefault();phone.setCustomValidity(tr('Nhập số điện thoại hợp lệ (7–15 chữ số).','Enter a valid phone number (7–15 digits).'));phone.reportValidity();return;}
 if(!rows.length&&!undecided.checked){e.preventDefault();status.textContent=tr('Vui lòng tích chọn ít nhất một dịch vụ hoặc chọn “Tôi chưa biết chọn dịch vụ nào”.','Select at least one service or indicate you need help choosing.');undecided.focus();return;}
 const detail=document.getElementById('needs').value.trim(), affiliation=document.getElementById('affiliation').value.trim();
 if(!detail){e.preventDefault();status.textContent=tr('Vui lòng mô tả nhu cầu nghiên cứu.','Please describe your research needs.');document.getElementById('needs').focus();return;}
 const codes=rows.length?rows.map(c=>c.dataset.code).join(', '):'UNDECIDED';
 form.elements.message.value=['[VERS Service]','Service codes: '+codes,'Indicative total (Ngoc): '+price(rows),'Affiliation: '+(affiliation||'Not specified'),'Research inquiry: '+detail].join('\n');
 submit.disabled=true;
 status.textContent=tr('Đang chuyển yêu cầu tới hệ thống tiếp nhận…','Sending your inquiry to the intake system…');
});
window.addEventListener('pageshow',()=>{if(form.elements.request_id.value)submit.disabled=false;clearStatus();update();});
update();
})();