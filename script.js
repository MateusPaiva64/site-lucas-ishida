
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root=document.documentElement;
  var hero=document.getElementById('topo'),slidesEl=hero.querySelector('.slides'),heroIn=hero.querySelector('.hero-in');
  var stage=document.getElementById('stage'),sPhoto=stage.querySelector('.photo'),cap=stage.querySelector('.cap'),sGlow=stage.querySelector('.sglow'),sVeil=stage.querySelector('.sveil');
  var st=document.getElementById('statement'),bar=document.getElementById('bar');
  var clamp=function(v){return v<0?0:v>1?1:v};

  /* ---------- frase que acende palavra por palavra ---------- */
  st.innerHTML=st.textContent.trim().split(/\s+/).map(function(w){return '<span>'+w+'</span>'}).join(' ');
  var spans=[].slice.call(st.querySelectorAll('span')),nOn=-1;

  /* ---------- logo: lente fechando ---------- */
  var PO=[];for(var k=0;k<6;k++){var pa=(-90+60*k)*Math.PI/180;PO.push([32+28*Math.cos(pa),32+28*Math.sin(pa)])}
  var f2=function(n){return n.toFixed(2)};
  function iris(svg,t){
    if(!svg)return;
    t=Math.round(t*250)/250;
    if(svg._t===t)return;svg._t=t;
    var r=svg._r||(svg._r={bl:svg.querySelector('.bl'),hx:svg.querySelector('.hx'),fl:svg.querySelector('.fl'),eye:svg.querySelector('.eye'),dr:svg.classList.contains('draw')});
    var R=20*(1-t)+.01,rot=60*t*Math.PI/180,V=[],d='',i,a;
    for(i=0;i<6;i++){a=(-90+60*i)*Math.PI/180+rot;V.push([32+R*Math.cos(a),32+R*Math.sin(a)])}
    for(i=0;i<6;i++){var q=V[(i+1)%6];d+='M'+f2(PO[i][0])+' '+f2(PO[i][1])+' '+f2(q[0])+' '+f2(q[1])}
    var hd='M'+V.map(function(p){return f2(p[0])+' '+f2(p[1])}).join(' ')+'Z';
    r.bl.setAttribute('d',d);r.hx.setAttribute('d',hd);r.fl.setAttribute('d','M4 32a28 28 0 1 0 56 0a28 28 0 1 0-56 0Z'+hd);
    var g=t,b0=r.dr?[0,0,0]:[244,247,252],gc=[38,196,128];
    if(r.dr)r.bl.style.stroke='rgb('+Math.round(b0[0]+(gc[0]-b0[0])*g)+','+Math.round(b0[1]+(gc[1]-b0[1])*g)+','+Math.round(b0[2]+(gc[2]-b0[2])*g)+')';
    if(r.dr)r.bl.style.strokeOpacity=(.5+.5*g).toFixed(2);
    r.eye.style.transform='scale('+Math.max(.001,1-t)+')';
    r.eye.style.opacity=Math.max(0,1-t*1.3);
  }
  var heroLogo=hero.querySelector('.mark.draw'),navLogo=document.querySelector('nav .mark');
  /* logo do menu: hover alterna a lente (aberta→fecha, fechada→abre) e grifa o nome */
  var navT=0,nv=0,nTarget=0,nRaf=0,brand=document.querySelector('nav .brand');
  function navDraw(){iris(navLogo,navT+((navT<.5?1:0)-navT)*nv)}
  function nStep(){nRaf=0;var d=nTarget-nv;if(Math.abs(d)<.002){nv=nTarget;navDraw();return}nv+=d*(nTarget?.085:.07);navDraw();nRaf=requestAnimationFrame(nStep)}
  if(brand){
    brand.addEventListener('pointerenter',function(){
      var ltr=navT<.5;brand.style.setProperty('--ui',ltr?'left':'right');brand.style.setProperty('--uo',ltr?'right':'left');
      brand.classList.add('ul');
      if(!matchMedia('(prefers-reduced-motion:reduce)').matches){nTarget=1;if(!nRaf)nRaf=requestAnimationFrame(nStep)}
    });
    brand.addEventListener('pointerleave',function(){brand.classList.remove('ul');nTarget=0;if(!nRaf)nRaf=requestAnimationFrame(nStep)});
  }
  /* hover/toque na logo da capa: a lente fecha e abre, suave (soma com a rolagem) */
  var heroT=0,hv=0,hTarget=0,hRaf=0;
  function hStep(){
    hRaf=0;var d=hTarget-hv;
    if(Math.abs(d)<.002){hv=hTarget;iris(heroLogo,Math.max(heroT,hv));return}
    hv+=d*(hTarget?.085:.07);iris(heroLogo,Math.max(heroT,hv));hRaf=requestAnimationFrame(hStep)
  }
  if(heroLogo&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    heroLogo.addEventListener('pointerenter',function(){hTarget=1;if(!hRaf)hRaf=requestAnimationFrame(hStep)});
    heroLogo.addEventListener('pointerleave',function(){hTarget=0;if(!hRaf)hRaf=requestAnimationFrame(hStep)});
  }

  /* ---------- medidas guardadas (nada de ler o layout a cada rolagem) ---------- */
  var M={h:innerHeight,doc:1,sTop:0,sH:1,qTop:0,qH:1};
  function measure(){
    var sy=scrollY,r=stage.getBoundingClientRect(),q=st.getBoundingClientRect();
    M.h=innerHeight;M.doc=Math.max(1,root.scrollHeight-M.h);
    M.sTop=r.top+sy;M.sH=r.height;M.qTop=q.top+sy;M.qH=q.height;
  }

  /* ---------- foto que se abre ao rolar ---------- */
  var SW={ix:24,iy:27,wf:.52,hf:.46,rad:32};
  sPhoto._win=function(){
    var R=sPhoto.getBoundingClientRect();
    return {C:R,T:{left:R.left+R.width*SW.ix/100,top:R.top+R.height*SW.iy/100,width:R.width*SW.wf,height:R.height*SW.hf},r:SW.rad};
  };
  var last={};
  function stageUpdate(prog){
    var s=Math.round(clamp(prog/.55)*1000)/1000,t=Math.round(clamp((prog-.6)/.25)*1000)/1000;
    if(last.s!==s){
      last.s=s;
      SW.wf=.52+s*.48;SW.hf=.46+s*.54;SW.ix=(1-SW.wf)/2*100;SW.iy=(1-SW.hf)/2*100;SW.rad=32*(1-s);
      sPhoto.style.clipPath='inset('+SW.iy.toFixed(2)+'% '+SW.ix.toFixed(2)+'% '+SW.iy.toFixed(2)+'% '+SW.ix.toFixed(2)+'% round '+SW.rad.toFixed(1)+'px)';
      /* brilho verde: nasce atrás da foto, cresce junto e toma a tela inteira */
      if(sGlow){sGlow.style.transform='scale('+(SW.wf*1.5).toFixed(3)+','+(SW.hf*1.5).toFixed(3)+')';sGlow.style.opacity=Math.min(1,s*3.2).toFixed(3);sVeil.style.opacity=Math.min(1,s*2.4).toFixed(3)}
    }
    if(last.t!==t){
      last.t=t;
      cap.style.opacity=t;
      cap.style.transform='translate3d(-50%,'+((1-t)*24).toFixed(1)+'px,0)';
    }
  }

  /* ---------- rolagem (um único quadro por vez) ---------- */
  var ticking=false;
  function tick(){
    ticking=false;
    var y=scrollY,h=M.h;
    var bp=Math.round(clamp(y/M.doc)*5000)/5000;
    if(last.bp!==bp){last.bp=bp;bar.style.transform='scaleX('+bp+')'}
    navT=clamp(y/M.doc*1.5);navDraw();
    if(y<h*1.3){
      var raw=y/(h*.9),p=Math.round(clamp(raw)*1000)/1000;
      if(last.p!==p){
        last.p=p;
        slidesEl.style.transform='scale('+(1.04+p*.18).toFixed(3)+')';
        slidesEl.style.opacity=(1-p*.9).toFixed(3);
        heroIn.style.transform='translate3d(0,'+(-p*60).toFixed(1)+'px,0)';
        heroIn.style.opacity=(1-p*.8).toFixed(3);
      }
      heroT=clamp(raw*1.7);iris(heroLogo,Math.max(heroT,hv));
    }
    if(y>M.qTop-h&&y<M.qTop+M.qH+h*.2){
      var sp=clamp((h*.85-(M.qTop-y))/(h*.55+M.qH*.6)),n=Math.floor(sp*spans.length*1.05);
      if(n!==nOn){for(var i=0;i<spans.length;i++)spans[i].classList.toggle('on',i<n);nOn=n}
    }
    if(y>M.sTop-h&&y<M.sTop+M.sH)stageUpdate(clamp((y-M.sTop)/Math.max(1,M.sH-h)));
  }
  function req(){if(!ticking){ticking=true;requestAnimationFrame(tick)}}
  function remeasure(){measure();req()}
  measure();
  if(reduce){
    sPhoto.style.clipPath='none';SW={ix:0,iy:0,wf:1,hf:1,rad:0};
    cap.style.opacity=1;cap.style.transform='translate3d(-50%,0,0)';
  }else{
    addEventListener('scroll',req,{passive:true});
    var lw=innerWidth,lh=innerHeight;
    addEventListener('resize',function(){var w=innerWidth,h=innerHeight;if(w===lw&&Math.abs(h-lh)<150)return;lw=w;lh=h;remeasure()}); /* ignora a barra do Safari que sobe e desce */
    addEventListener('load',remeasure);
    if(window.ResizeObserver)new ResizeObserver(remeasure).observe(document.body);
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(remeasure);
    tick();
  }

  /* ---------- carrossel da capa ---------- */
  var sl=[].slice.call(hero.querySelectorAll('.slide')),dots=[].slice.call(hero.querySelectorAll('.dots button')),ci=0,ct=null,heroOn=true;
  function go(n){
    if(n===ci)return;
    var old=sl[ci];old.classList.remove('on');old.classList.add('prev');
    setTimeout(function(){old.classList.remove('prev')},2100);
    ci=n;sl[ci].classList.remove('prev');sl[ci].classList.add('on');
    dots.forEach(function(d,j){d.classList.toggle('on',j===ci)});
  }
  function cStop(){clearInterval(ct);ct=null}
  function cStart(){cStop();if(!reduce&&heroOn&&!document.hidden)ct=setInterval(function(){go((ci+1)%sl.length)},6000)}
  dots.forEach(function(d,j){d.addEventListener('click',function(){go(j);cStart()})});
  document.addEventListener('visibilitychange',function(){document.hidden?cStop():cStart()});
  cStart();

  /* ---------- pausa animações que não estão na tela ---------- */
  var box=document.querySelector('.contact .box');
  var vio=new IntersectionObserver(function(es){es.forEach(function(e){
    e.target.classList.toggle('off',!e.isIntersecting);
    if(e.target===hero){heroOn=e.isIntersecting;heroOn?cStart():cStop()}
  })});
  vio.observe(hero);vio.observe(box);

  /* ---------- fotos carregam só quando precisam ---------- */
  function loadBg(el){
    var u=el.getAttribute('data-img');if(!u||el._ld)return;el._ld=1;
    var im=new Image();im.onload=function(){el.style.setProperty('--img',"url('"+u+"')")};im.src=u;
  }
  var lio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){loadBg(e.target);lio.unobserve(e.target)}})},{rootMargin:'900px 0px'});
  document.querySelectorAll('.photo[data-img]').forEach(function(el){lio.observe(el)});
  function loadSlides(){var q=[].slice.call(hero.querySelectorAll('.im[data-img]')),i=0;(function nx(){if(i<q.length){loadBg(q[i++]);setTimeout(nx,700)}})()}
  if(document.readyState==='complete')setTimeout(loadSlides,300);else addEventListener('load',function(){setTimeout(loadSlides,1200)});

  /* ---------- entrada suave ao rolar ---------- */
  /* as entradas se repetem: ao sair da tela o elemento "reseta" e anima de novo quando volta */
  function rvShow(el){if(el._on)return;el._on=1;clearTimeout(el._t);el.classList.add('in');el._t=setTimeout(function(){el.style.transitionDelay='';el.classList.add('done')},1500)}
  function rvHide(el){if(!el._on)return;el._on=0;clearTimeout(el._t);el.classList.remove('in','done');el.style.transitionDelay=el._d}
  var rio=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.intersectionRatio>=.15)rvShow(e.target);else if(!e.isIntersecting)rvHide(e.target);
  })},{threshold:[0,.15]});
  document.querySelectorAll('.rv').forEach(function(el,i){el._d=(i%3)*90+'ms';el.style.transitionDelay=el._d;rio.observe(el)});

  /* ---------- brilho que segue o mouse ---------- */
  document.querySelectorAll('.fx,nav li a').forEach(function(el){el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();el.style.setProperty('--mx',(e.clientX-r.left)+'px');el.style.setProperty('--my',(e.clientY-r.top)+'px')})});
})();


/* Tocar para ampliar: a foto cresce do lugar onde está até o centro, usando só transform e recorte */
(function(){
  var lb=document.getElementById('lb'),box=lb.querySelector('.lb-img'),sh=lb.querySelector('.lb-sh');
  var cur=null,timer=null,pressEl=null,sx=0,sy=0,openedAt=0,cache={},info=null;
  var SEL='.grid .photo,.stage .photo,.about .photo,.gal .photo';
  var OPEN_CLIP='inset(0px 0px 0px 0px round 26px)';
  function src(el){var v=el.style.getPropertyValue('--img');return v&&v.trim()?v.trim():null}
  function ratioOf(v,cb){
    if(cache[v]){cb(cache[v]);return}
    var m=v.match(/url\((['"]?)(.*?)\1\)/),im=new Image();
    im.onload=function(){cache[v]=im.naturalWidth/im.naturalHeight;cb(cache[v])};
    im.onerror=function(){cb(.6667)};
    im.src=m?m[2]:'';
  }
  function posOf(el){
    var p=(el.style.getPropertyValue('--pos')||'center').trim().split(/\s+/);
    function f(t){if(t==='center')return .5;if(t==='left'||t==='top')return 0;if(t==='right'||t==='bottom')return 1;var n=parseFloat(t);return isNaN(n)?.5:n/100}
    return [f(p[0]),f(p[1]===undefined?'center':p[1])];
  }
  /* estado inicial (miniatura) em termos do tamanho final da foto ampliada */
  function origin(el,iw,ih,F){
    var C=el.getBoundingClientRect(),T=C,rad=parseFloat(getComputedStyle(el).borderTopLeftRadius)||0;
    if(el._win){var w=el._win();C=w.C;T=w.T;rad=w.r}
    var sT=Math.max(C.width/iw,C.height/ih),p=posOf(el);
    var ix=C.left+(C.width-iw*sT)*p[0],iy=C.top+(C.height-ih*sT)*p[1];
    var k=iw*sT/F.w;
    var L=(T.left-ix)/k,Tp=(T.top-iy)/k,W=T.width/k,H=T.height/k;
    var R=F.w-L-W,B=F.h-Tp-H;
    return {
      t:'translate('+(ix-F.left)+'px,'+(iy-F.top)+'px) scale('+k+')',
      c:'inset('+Math.max(0,Tp)+'px '+Math.max(0,R)+'px '+Math.max(0,B)+'px '+Math.max(0,L)+'px round '+(rad/k)+'px)'
    };
  }
  function cancel(){clearTimeout(timer);timer=null;if(pressEl){pressEl.style.transform='';pressEl=null}}
  function open(el){
    var v=src(el);pressEl=null;cur=el;
    ratioOf(v,function(r){
      var iw=r*1000,ih=1000;
      el.style.transition='none';el.style.transform='';
      var maxW=innerWidth*.94,maxH=innerHeight*.84,w,h;
      if(maxW/maxH<r){w=maxW;h=w/r}else{h=maxH;w=h*r}
      var F={left:(innerWidth-w)/2,top:(innerHeight-h)/2-10,w:w,h:h};
      info={iw:iw,ih:ih,F:F};
      [box,sh].forEach(function(n){n.style.left=F.left+'px';n.style.top=F.top+'px';n.style.width=F.w+'px';n.style.height=F.h+'px'});
      box.style.backgroundImage=v;
      var o=origin(el,iw,ih,F);
      box.classList.remove('go');box.style.transform=o.t;box.style.clipPath=o.c;
      lb.classList.add('on');
      document.documentElement.style.overflow='hidden';
      el.style.visibility='hidden';
      void box.offsetWidth;
      box.classList.add('go');
      openedAt=Date.now();
      requestAnimationFrame(function(){
        lb.classList.add('show');
        box.style.transform='none';box.style.clipPath=OPEN_CLIP;
      });
    });
  }
  function finish(el){
    lb.classList.remove('on','show');box.classList.remove('go');
    el.style.visibility='';el.style.transition='';
    document.documentElement.style.overflow='';
  }
  function close(){
    if(!cur||Date.now()-openedAt<500)return;
    var el=cur;cur=null;
    var o=origin(el,info.iw,info.ih,info.F);
    lb.classList.remove('show');
    box.style.transform=o.t;box.style.clipPath=o.c;
    setTimeout(function(){finish(el)},780);
  }
  document.addEventListener('pointerdown',function(e){
    if(e.button>0||lb.classList.contains('on'))return;
    var el=e.target.closest(SEL);
    if(!el||!src(el))return;
    cancel();pressEl=el;sx=e.clientX;sy=e.clientY;
    el.style.transitionDelay='0ms';
    el.style.transition='transform .45s cubic-bezier(.22,.61,.36,1)';
    el.style.transform='scale(.965)';
    ratioOf(src(el),function(){});
  });
  /* basta um toque/clique: abre ao soltar, a menos que tenha sido um arrasto ou rolagem */
  document.addEventListener('pointermove',function(e){if(pressEl&&Math.hypot(e.clientX-sx,e.clientY-sy)>12)cancel()});
  document.addEventListener('pointerup',function(e){
    var t=pressEl;if(!t||lb.classList.contains('on'))return;
    if(Math.hypot(e.clientX-sx,e.clientY-sy)>12){cancel();return}
    open(t);
  });
  document.addEventListener('pointercancel',cancel);
  document.addEventListener('contextmenu',function(e){if(e.target.closest&&e.target.closest(SEL))e.preventDefault()});
  lb.addEventListener('click',close);
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  addEventListener('resize',function(){if(cur){var el=cur;cur=null;finish(el)}});
})();


/* Galeria: o botão abre o restante das fotos (só transform e recorte, sem recalcular o layout a cada quadro) */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var btn=document.getElementById('moreBtn'),wrap=document.getElementById('galWrap'),gal=document.getElementById('gal'),after=document.getElementById('after');
  function fitLbl(){var l=btn.querySelector('.lbl'),a1=btn.querySelector('.l1'),a2=btn.querySelector('.l2');l.style.width='auto';var w1=Math.ceil(a1.getBoundingClientRect().width),w2=Math.ceil(a2.getBoundingClientRect().width);l.style.width='';btn.style.setProperty('--w1',w1+'px');btn.style.setProperty('--w2',w2+'px')}
  fitLbl();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitLbl);
  var items=[].slice.call(gal.querySelectorAll('.photo')),open=false,busy=false,loaded=null,SHEET='cubic-bezier(.32,.72,0,1)';
  function imgLoad(el){
    if(el._p)return el._p;
    var u=el.getAttribute('data-gimg');
    return el._p=new Promise(function(res){
      var im=new Image();
      im.onload=function(){(im.decode?im.decode():Promise.resolve()).catch(function(){}).then(function(){el.style.setProperty('--img',"url('"+u+"')");res()})};
      im.onerror=function(){res()};
      im.src=u;
    });
  }
  function loadAll(){return loaded||(loaded=Promise.all(items.map(imgLoad)))}
  new IntersectionObserver(function(es,o){if(es[0].isIntersecting){loadAll();o.disconnect()}},{rootMargin:'1500px 0px'}).observe(btn);

  /* colunas equilibradas (2 no celular, 3 no computador) */
  function layoutGal(){
    var cols=innerWidth>900?3:2;
    if(gal._c===cols)return;
    gal._c=cols;gal.textContent='';gal.style.setProperty('--c',cols);
    var cs=[],hs=[],cnt=[],i;
    for(i=0;i<cols;i++){var c=document.createElement('div');c.className='gcol';gal.appendChild(c);cs.push(c);hs.push(0);cnt.push(0)}
    items.forEach(function(it){
      var k=hs.indexOf(Math.min.apply(null,hs));
      cs[k].appendChild(it);hs[k]+=parseFloat(it.getAttribute('data-r'));
      it.style.setProperty('--i',cnt[k]*cols+k);cnt[k]++;
    });
  }
  var gw=innerWidth;addEventListener('resize',function(){if(innerWidth===gw)return;gw=innerWidth;if(open)layoutGal()});

  function clear(){
    after.style.transition=after.style.transform=after.style.willChange='';
    wrap.style.transition=wrap.style.clipPath=wrap.style.willChange='';
  }
  function openG(){
    busy=true;btn.classList.add('busy');
    Promise.race([loadAll(),new Promise(function(r){setTimeout(r,1800)})]).then(function(){
      layoutGal();wrap.classList.add('on');
      var H=wrap.offsetHeight,top=wrap.getBoundingClientRect().top+scrollY;
      btn.classList.remove('busy');
      if(reduce){gal.classList.add('show','done');btn.classList.add('open');btn.setAttribute('aria-expanded','true');open=true;busy=false;return}
      after.style.transition='none';after.style.transform='translate3d(0,'+(-H)+'px,0)';after.style.willChange='transform';
      wrap.style.transition='none';wrap.style.clipPath='inset(0 0 100% 0)';wrap.style.willChange='clip-path';
      void wrap.offsetHeight;
      after.style.transition='transform .95s '+SHEET;wrap.style.transition='clip-path .95s '+SHEET;
      requestAnimationFrame(function(){
        after.style.transform='translate3d(0,0,0)';wrap.style.clipPath='inset(0 0 0 0)';
        gal.classList.add('show');btn.classList.add('open');btn.setAttribute('aria-expanded','true');
        var target=top-innerHeight*.28;if(target>scrollY+40)scrollTo({top:target,behavior:'smooth'});
      });
      setTimeout(function(){clear();gal.classList.add('done');open=true;busy=false},1150);
    });
  }
  function finishClose(){
    wrap.classList.remove('on');gal.classList.remove('show','done');clear();open=false;busy=false;
  }
  function closeG(){
    busy=true;
    var H=wrap.offsetHeight,top=wrap.getBoundingClientRect().top+scrollY;
    btn.classList.remove('open');btn.setAttribute('aria-expanded','false');
    var target=Math.max(0,top-innerHeight*.5);
    if(scrollY>target+20)scrollTo({top:target,behavior:'smooth'});
    if(reduce){finishClose();return}
    after.style.transition='none';after.style.transform='translate3d(0,0,0)';after.style.willChange='transform';
    wrap.style.transition='none';wrap.style.clipPath='inset(0 0 0 0)';wrap.style.willChange='clip-path';
    void wrap.offsetHeight;
    after.style.transition='transform .85s '+SHEET;wrap.style.transition='clip-path .85s '+SHEET;
    requestAnimationFrame(function(){
      after.style.transform='translate3d(0,'+(-H)+'px,0)';wrap.style.clipPath='inset(0 0 100% 0)';
    });
    /* só encolhe de vez quando a rolagem já subiu o bastante, para a página não dar salto */
    var newMax=document.documentElement.scrollHeight-H-innerHeight,tries=0;
    setTimeout(function w(){if(scrollY<=newMax-2||tries++>40)finishClose();else setTimeout(w,50)},950);
  }
  btn.addEventListener('click',function(){
    if(busy)return;
    btn.classList.remove('pulse');void btn.offsetWidth;btn.classList.add('pulse');
    open?closeG():openG();
  });
  btn.addEventListener('animationend',function(){btn.classList.remove('pulse')});
})();


(function(){
  var nm=document.querySelector('.nm'),fs=document.querySelectorAll('.facts [data-n]');
  if(nm){nm.addEventListener('touchstart',function(){nm.classList.add('on');setTimeout(function(){nm.classList.remove('on')},1400)},{passive:true})}
  if(!fs.length||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  fs.forEach(function(e){e.textContent='0'});
  var io=new IntersectionObserver(function(en){en.forEach(function(x){var el=x.target;
    if(x.intersectionRatio>=.6){if(el._run)return;el._run=1;var n=+el.dataset.n,t0=performance.now(),d=1600;
      (function st(t){if(!el._run)return;var p=Math.min(1,(t-t0)/d),e=1-Math.pow(1-p,4);el.textContent=Math.round(n*e);if(p<1)requestAnimationFrame(st)})(t0)}
    else if(!x.isIntersecting){el._run=0;el.textContent='0'}
  })},{threshold:[0,.6]});
  fs.forEach(function(e){io.observe(e)});
})();


(function(){
  var p=document.getElementById('bio');if(!p)return;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window))return;
  var txt=p.textContent.trim(),ws=txt.split(/\s+/);p.setAttribute('aria-label',txt);p.textContent='';
  ws.forEach(function(w,i){var s=document.createElement('span');s.className='w';s.setAttribute('aria-hidden','true');s.style.setProperty('--k',Math.min(i,60));s.textContent=w;p.appendChild(s);if(i<ws.length-1)p.appendChild(document.createTextNode(' '))});
  var tA=0,tB=0;
  var io=new IntersectionObserver(function(en){var x=en[0];
    if(x.intersectionRatio>=.5){if(p.classList.contains('in')||tA)return;tA=setTimeout(function(){tA=0;p.classList.add('in');tB=setTimeout(function(){p.classList.add('done')},1000+Math.min(ws.length,60)*38+200)},350)}
    else if(!x.isIntersecting){clearTimeout(tA);clearTimeout(tB);tA=0;p.classList.remove('in','done')}
  },{threshold:[0,.5]});
  io.observe(p);
})();


(function(){
  var f=document.querySelector('.pframe');if(!f)return;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!matchMedia('(hover:hover)').matches)return;
  var ph=f.querySelector('.photo'),r=null,raf=0,nx=0,ny=0;
  function put(){raf=0;var st=f.style;
    st.setProperty('--rx',(-ny*10).toFixed(2)+'deg');st.setProperty('--ry',(nx*12).toFixed(2)+'deg');
    st.setProperty('--bx',(-nx*22).toFixed(1)+'px');st.setProperty('--by',(-ny*16).toFixed(1)+'px');
    st.setProperty('--gx',(nx*90).toFixed(0)+'px');st.setProperty('--gy',(ny*90).toFixed(0)+'px')}
  function sched(){if(!raf)raf=requestAnimationFrame(put)}
  function reset(){nx=ny=0;sched()}
  ph.addEventListener('pointerenter',function(e){if(e.pointerType!=='mouse')return;r=ph.getBoundingClientRect();f.classList.remove('rest');f.classList.add('tilt')});
  ph.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||!r)return;
    nx=Math.max(-1,Math.min(1,((e.clientX-r.left)/r.width-.5)*2));ny=Math.max(-1,Math.min(1,((e.clientY-r.top)/r.height-.5)*2));sched()});
  ph.addEventListener('pointerleave',function(){r=null;f.classList.remove('tilt');f.classList.add('rest');reset()});
  ph.addEventListener('pointerdown',function(){f.classList.remove('tilt');f.classList.add('rest');reset()});
  window.addEventListener('scroll',function(){if(r)r=ph.getBoundingClientRect()},{passive:true});
})();


/* menu: cada botão leva até a seção com uma viagem de rolagem diferente */
(function(){
  var tr=document.getElementById('tr'),busy=false,cancel=false,RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(!tr)return;
  var E={
    glide:function(t){return 1-Math.pow(1-t,2.6)}   /* uma curva só, discreta: parte logo e freia suave */
  };
  var CFG={portfolio:{e:'glide',k:.22,min:850,max:1250},sobre:{e:'glide',k:.24,min:900,max:1400},contato:{e:'glide',k:.26,min:1000,max:1600}};
  function top(el){return Math.round(el.getBoundingClientRect().top+scrollY)}
  function stop(){cancel=true}
  function go(id,el){
    var c=CFG[id],from=scrollY,to=top(el),dist=Math.abs(to-from);
    if(dist<4)return;
    busy=true;cancel=false;
    var dur=Math.min(c.max,Math.max(c.min,500+dist*c.k)),ease=E[c.e],t0=0,doc=document.documentElement;
    doc.style.scrollBehavior='auto';
    addEventListener('wheel',stop,{passive:true});addEventListener('touchstart',stop,{passive:true});addEventListener('keydown',stop);
    function fin(arrive){
      removeEventListener('wheel',stop);removeEventListener('touchstart',stop);removeEventListener('keydown',stop);
      doc.style.scrollBehavior='';busy=false;
      history.replaceState(null,'','#'+id);

    }
    (function step(now){
      if(!t0)t0=now;
      if(cancel){fin(false);return}
      var p=Math.min(1,(now-t0)/dur);
      scrollTo(0,Math.round(from+(to-from)*ease(p)));
      if(p<1)requestAnimationFrame(step);else{scrollTo(0,to);fin(true)}
    })(performance.now());
  }
  document.querySelectorAll('nav li a[href^="#"]').forEach(function(l){
    l.addEventListener('click',function(e){
      var id=l.getAttribute('href').slice(1),el=document.getElementById(id);if(!el||!CFG[id])return;
      e.preventDefault();if(busy)return;
      if(RM){scrollTo({top:top(el),behavior:'instant'});return}
      go(id,el);
    });
  });
})();


/* contato: o cartão acompanha o mouse (inclinação leve, luz que segue e texto em camadas) */
(function(){
  var b=document.querySelector('.contact .box');if(!b)return;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!matchMedia('(hover:hover)').matches)return;
  var r=null,raf=0,nx=0,ny=0,px=0,py=0;
  function put(){raf=0;var st=b.style;
    st.setProperty('--rx',(-ny*3.2).toFixed(2)+'deg');st.setProperty('--ry',(nx*4.5).toFixed(2)+'deg');
    st.setProperty('--px',nx.toFixed(3));st.setProperty('--py',ny.toFixed(3));
    st.setProperty('--sx',px.toFixed(0)+'px');st.setProperty('--sy',py.toFixed(0)+'px')}
  function sched(){if(!raf)raf=requestAnimationFrame(put)}
  b.addEventListener('pointerenter',function(e){if(e.pointerType!=='mouse')return;r=b.getBoundingClientRect();b.classList.remove('rest');b.classList.add('hot')});
  b.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||!r)return;
    px=e.clientX-r.left;py=e.clientY-r.top;
    nx=Math.max(-1,Math.min(1,(px/r.width-.5)*2));ny=Math.max(-1,Math.min(1,(py/r.height-.5)*2));sched()});
  b.addEventListener('pointerleave',function(){r=null;nx=ny=0;b.classList.remove('hot');b.classList.add('rest');sched()});
  addEventListener('scroll',function(){if(r)r=b.getBoundingClientRect()},{passive:true});
})();


/* portfólio e galeria: uma névoa verde bem leve acompanha o mouse por trás das fotos */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!matchMedia('(hover:hover)').matches)return;
  function glow(g){
    if(!g)return;
    var r=null,raf=0,x=0,y=0;
    function put(){raf=0;g.style.setProperty('--gx',x.toFixed(0)+'px');g.style.setProperty('--gy',y.toFixed(0)+'px')}
    var off=0;
    function on(){if(off){clearTimeout(off);off=0}g.classList.add('lit')}
    function fade(){if(!off)off=setTimeout(function(){off=0;g.classList.remove('lit')},140)}
    function hit(e){return !!(e.target.closest&&e.target.closest('.photo'))}
    g.addEventListener('pointerenter',function(e){if(e.pointerType!=='mouse')return;r=g.getBoundingClientRect();x=e.clientX-r.left;y=e.clientY-r.top;put();if(hit(e))on()});
    g.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||!r)return;x=e.clientX-r.left;y=e.clientY-r.top;if(!raf)raf=requestAnimationFrame(put);if(hit(e))on();else fade()});
    g.addEventListener('pointerleave',function(){r=null;fade()});
    addEventListener('scroll',function(){if(r)r=g.getBoundingClientRect()},{passive:true});
  }
  glow(document.querySelector('.grid'));glow(document.getElementById('galWrap'));
})();


/* frases dinâmicas: um pequeno repertório que troca com suavidade */
(function(){
  var RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var SETS=[
    {id:'dynHero',ms:5200,list:['Cada um tem uma história.','A luz certa, no instante exato.','Olhares que ficam na memória.','Pelos, penas e muita personalidade.','O tempo deles, o clique no momento certo.']},
    {id:'dynContact',ms:6500,list:['Conte sobre o seu animal e escolha uma data.','Cada ensaio começa com uma boa conversa.','Vamos registrar o melhor lado do seu bichinho.']}
  ];
  SETS.forEach(function(S){
    var el=document.getElementById(S.id);if(!el)return;
    var i=0,timer=0,vis=false,L=S.list;
    function fit(){el.style.minHeight='';var h=0;L.forEach(function(t){el.textContent=t;h=Math.max(h,el.offsetHeight)});el.textContent=L[i];el.style.minHeight=h+'px'}
    fit();addEventListener('resize',fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
    if(RM||!el.animate)return;
    var K=function(o,y,b){return{opacity:o,transform:'translate3d(0,'+y+'px,0)',filter:'blur('+b+'px)'}};
    function next(){
      timer=0;if(!vis||document.hidden){return}
      i=(i+1)%L.length;
      var out=el.animate([K(1,0,0),K(0,-10,6)],{duration:560,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'});
      out.onfinish=function(){el.textContent=L[i];el.animate([K(0,12,6),K(1,0,0)],{duration:900,easing:'cubic-bezier(.32,.72,0,1)'});out.cancel();arm()}
    }
    function arm(){clearTimeout(timer);if(vis)timer=setTimeout(next,S.ms)}
    new IntersectionObserver(function(en){vis=en[0].isIntersecting;if(vis)arm();else clearTimeout(timer)},{threshold:.2}).observe(el);
    document.addEventListener('visibilitychange',function(){if(!document.hidden)arm()});
  });
})();

/* capa: ao voltar ao topo, os textos entram de novo */
(function(){
  var hero=document.querySelector('.hero');if(!hero)return;
  var away=false,els=[hero.querySelector('h1'),hero.querySelector('p'),hero.querySelector('.cta')];
  addEventListener('scroll',function(){
    var y=scrollY;
    if(y>innerHeight*.7)away=true;
    else if(y<30&&away){away=false;els.forEach(function(e){if(!e)return;e.style.animation='none';void e.offsetWidth;e.style.animation=''})}
  },{passive:true});
})();


/* celular: o giroscópio faz o papel do mouse (foto 3D do Sobre e cartão de Contato) */
(function(){
  if(!('DeviceOrientationEvent' in window))return;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  var f=document.querySelector('.pframe'),b=document.querySelector('.contact .box');
  if(!f&&!b)return;
  var t={f:{nx:0,ny:0,on:false,x:0,y:0},b:{nx:0,ny:0,on:false,x:0,y:0}};
  var bg=null,bb=null,raf=0,live=false,rawX=0,rawY=0,got=false;
  function clamp(v){return Math.max(-1,Math.min(1,v))}
  function onOri(e){
    if(e.gamma==null||e.beta==null)return;
    var a=(screen.orientation&&screen.orientation.angle)||0,gx=e.gamma,gy=e.beta;
    if(a===90){gx=e.beta;gy=-e.gamma}else if(a===270||a===-90){gx=-e.beta;gy=e.gamma}
    if(!got){bg=gx;bb=gy;got=true}
    /* o "ponto neutro" acompanha devagar: o efeito reage ao movimento, não à posição parada */
    bg+=(gx-bg)*.004;bb+=(gy-bb)*.004;
    rawX=clamp((gx-bg)/6);rawY=clamp((gy-bb)/6);
    if(!raf)raf=requestAnimationFrame(step);
  }
  function put(k){
    var o=t[k];
    if(k==='f'){var st=f.style;
      st.setProperty('--rx',(-o.y*17).toFixed(2)+'deg');st.setProperty('--ry',(o.x*20).toFixed(2)+'deg');
      st.setProperty('--bx',(-o.x*34).toFixed(1)+'px');st.setProperty('--by',(-o.y*26).toFixed(1)+'px');
      st.setProperty('--gx',(o.x*90).toFixed(0)+'px');st.setProperty('--gy',(o.y*90).toFixed(0)+'px')}
    else{var s2=b.style,w=b.offsetWidth,h=b.offsetHeight;
      s2.setProperty('--rx',(-o.y*6).toFixed(2)+'deg');s2.setProperty('--ry',(o.x*8).toFixed(2)+'deg');
      s2.setProperty('--px',o.x.toFixed(3));s2.setProperty('--py',o.y.toFixed(3));
      s2.setProperty('--sx',((o.x+1)/2*w).toFixed(0)+'px');s2.setProperty('--sy',((o.y+1)/2*h).toFixed(0)+'px')}
  }
  function step(){
    raf=0;var again=false;
    ['f','b'].forEach(function(k){
      var el=k==='f'?f:b,o=t[k];if(!el)return;
      var tx=o.on?rawX:0,ty=o.on?rawY:0;
      o.x+=(tx-o.x)*.2;o.y+=(ty-o.y)*.2;
      if(Math.abs(tx-o.x)>.002||Math.abs(ty-o.y)>.002||o.on){again=true;put(k)}
      else if(o.x||o.y){o.x=o.y=0;put(k)}
    });
    if(again&&live)raf=requestAnimationFrame(step);
  }
  function watch(k,el,cls){
    if(!el)return;
    new IntersectionObserver(function(en){
      var on=en[0].isIntersecting&&en[0].intersectionRatio>.35,o=t[k];
      if(on&&!o.on){el.classList.remove('rest');el.classList.add(cls)}
      if(!on&&o.on){el.classList.remove(cls);el.classList.add('rest')}
      o.on=on;if(!raf)raf=requestAnimationFrame(step);
    },{threshold:[0,.35,.6]}).observe(el);
  }
  function start(){
    if(live)return;live=true;
    addEventListener('deviceorientation',onOri,{passive:true});
    watch('f',f&&f.querySelector('.photo')&&f,'tilt');watch('b',b,'hot');
    document.addEventListener('visibilitychange',function(){live=!document.hidden;if(live&&!raf)raf=requestAnimationFrame(step)});
  }
  var D=window.DeviceOrientationEvent;
  /* já fica ouvindo: no Android os dados chegam direto; no iPhone só depois da permissão */
  start();
  if(typeof D.requestPermission==='function'){
    /* iPhone/iPad: o Safari só pede a permissão num toque de verdade (rolar a tela não vale) */
    function ask(){
      D.requestPermission().then(function(r){
        if(r==='granted'||r==='denied')document.removeEventListener('click',ask,true);
      }).catch(function(){});
    }
    document.addEventListener('click',ask,true);
  }
})();
