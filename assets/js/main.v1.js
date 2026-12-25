(function(){
  'use strict';
  var d=document.querySelector('[data-drawer]');
  var openBtns=document.querySelectorAll('[data-open-drawer]');
  var body=document.body, lastFocus=null;
  function openD(){
    if(!d)return; lastFocus=document.activeElement;
    d.hidden=false; body.style.overflow='hidden';
    var f=d.querySelector('a,button'); if(f)f.focus();
  }
  function closeD(){
    if(!d)return; d.hidden=true; body.style.overflow='';
    if(lastFocus&&lastFocus.focus)lastFocus.focus();
  }
  openBtns.forEach(function(b){b.addEventListener('click',openD);});
  if(d){
    d.addEventListener('click',function(e){ if(e.target.closest('[data-close-drawer]'))closeD(); });
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&!d.hidden)closeD();
      if(e.key==='Tab'&&!d.hidden){
        var items=d.querySelectorAll('a[href],button:not([disabled])');
        if(!items.length)return;
        var first=items[0],last=items[items.length-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
      }
    });
  }
  document.querySelectorAll('[data-qa] details').forEach(function(el){
    el.addEventListener('toggle',function(){
      if(el.open) el.parentElement.querySelectorAll('details').forEach(function(o){if(o!==el)o.open=false;});
    });
  });
  document.querySelectorAll('[data-form]').forEach(function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var g=function(n){var el=f.querySelector('[name="'+n+'"]');return el?el.value.trim():'';};
      var txt='Заявка: '+g('name')+', '+g('phone')+(g('route')?', маршрут: '+g('route'):'')+(g('date')?', дата: '+g('date'):'');
      var ok=f.querySelector('[data-ok]');
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(txt).catch(function(){});
      }
      if(ok){ok.style.display='block';ok.textContent='Текст заявки скопирован. Вставьте его в Viber или Telegram, либо просто позвоните — так быстрее всего.';}
    });
  });
  var px=document.querySelector('[data-pick]');
  if(px){
    var out=px.querySelector('[data-out]'), rng=px.querySelector('[data-size]'),
        sizeV=px.querySelector('[data-sizev]'), big=px.querySelector('[data-big]'),
        desc=px.querySelector('[data-desc]'), rows=px.querySelector('[data-rows]');
    var FLEET=[
      {seats:8, name:'Микроавтобус 8 мест', note:'небольшая группа, трансфер, доставка сотрудников'},
      {seats:15, name:'Микроавтобус 15 мест', note:'группа до 15 человек, развозка бригад'},
      {seats:20, name:'Микроавтобус 20 мест', note:'развозка персонала, трансфер, короткие туры'},
      {seats:50, name:'Автобус 50 мест', note:'большие группы, экскурсии, доставка сотрудников'}
    ];
    function purpose(){
      var r=px.querySelector('input[name="why"]:checked');
      return r?r.value:'transfer';
    }
    function calc(){
      var n=parseInt(rng.value,10)||1;
      sizeV.textContent=n+(n===1?' человек':' человек');
      var pick=null;
      for(var i=0;i<FLEET.length;i++){ if(n<=FLEET[i].seats){pick=FLEET[i];break;} }
      var units=1;
      if(!pick){ pick=FLEET[FLEET.length-1]; units=Math.ceil(n/pick.seats); }
      big.textContent=pick.name+(units>1?' × '+units:'');
      var free=pick.seats*units-n;
      var p=purpose();
      var ptxt=p==='transfer'?'Трансфер':(p==='work'?'Развозка персонала':'Экскурсия');
      desc.textContent=ptxt+' · '+pick.note+'.';
      rows.innerHTML='<div><span>Мест в машине</span><b>'+pick.seats+'</b></div>'
        +'<div><span>Машин нужно</span><b>'+units+'</b></div>'
        +'<div><span>Свободных мест</span><b>'+free+'</b></div>'
        +'<div><span>Стоимость</span><b>по маршруту</b></div>';
    }
    rng.addEventListener('input',calc);
    px.querySelectorAll('input[name="why"]').forEach(function(r){r.addEventListener('change',calc);});
    calc();
  }
})();
