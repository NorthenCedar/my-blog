/** 只给断链演出设置向下滚动上限，不改全页 overflow，向上操作仍然可用。 */
export function createForgeScrollLock(body:HTMLElement,bounds:()=>{start:number;end:number}){
  const events=new AbortController(),options={signal:events.signal};
  const previous=body.dataset.chainScrollLock;
  let ready=false,hasFrame=false,completed=false,bypassed=false,disposed=false,locked=false;
  let ceiling=0,lastAmount=0,touchY:number|null=null,glideRaf=0,timer:ReturnType<typeof setTimeout>|undefined;
  const samples:{y:number;t:number}[]=[];
  const nowMs=()=>typeof performance!=='undefined'?performance.now():Date.now();
  const stopGlide=()=>{if(glideRaf&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(glideRaf);glideRaf=0;};
  // clear 只解除断链锁，不打断尚未到达终点的触屏惯性滑行（scroll/frame(0) 在舞台中段每帧都会调 clear）。
  const clear=()=>{locked=false;body.dataset.chainScrollLock='false';if(timer!==undefined){clearTimeout(timer);timer=undefined;}};
  const suspend=()=>{stopGlide();bypassed=true;clear();};
  const eligible=()=>ready&&hasFrame&&!completed&&!bypassed&&!disposed&&!document.hidden;
  const position=()=>{const value=bounds();return Number.isFinite(value.start)&&Number.isFinite(value.end)&&value.end>value.start?value:null;};
  const rewind=(y:number,range:{start:number;end:number})=>y<=range.start+(range.end-range.start)*.88;
  const move=(top:number)=>{if(window.scrollY>top+.5||window.scrollY<top-.5)window.scrollTo({top,behavior:'instant'});};
  function hold(top:number){
    stopGlide();
    if(!locked){
      locked=true;ceiling=top;body.dataset.chainScrollLock='true';
      // 即使位置没变也要调用一次，取消此前滚轮或锚点留下的平滑滚动。
      window.scrollTo({top:ceiling,behavior:'instant'});
      ceiling=window.scrollY;
      // 低帧率、上下文丢失等情况下也不能留下永久滚动限制。
      timer=setTimeout(()=>{timer=undefined;suspend();},2000);
    }else ceiling=Math.min(ceiling,top);
  }
  const overlay=(target:EventTarget|null)=>(target as HTMLElement|null)?.closest?.('dialog[open],.navpanel');
  function down(event:Event,delta:number){
    if(delta<=0||!eligible()||overlay(event.target))return;
    const range=position();if(!range)return;
    if(locked){if(event.cancelable)event.preventDefault();return;}
    if(window.scrollY+delta>range.end){
      if(event.cancelable)event.preventDefault();hold(range.end);move(range.end);
    }
  }
  function pushSample(y:number,t:number){
    samples.push({y,t});
    while(samples.length>2&&t-samples[0].t>110)samples.shift();
  }
  /** 按最近 ~110ms 窗口计算向下甩手速度，避免抬手最后一帧微小停顿把惯性吞掉。 */
  function releaseVelocity(now:number){
    if(samples.length<2)return 0;
    const last=samples[samples.length-1];
    if(now-last.t>80)return 0;
    const first=samples[0];
    const span=Math.max(8,last.t-first.t);
    const avg=(first.y-last.y)/span;
    let peak=0;
    for(let i=1;i<samples.length;i++){
      const dt=Math.max(8,samples[i].t-samples[i-1].t);
      const seg=(samples[i-1].y-samples[i].y)/dt;
      if(seg>peak)peak=seg;
    }
    return avg>0?Math.max(avg,peak*0.75):0;
  }
  function startGlide(initialVelocity:number){
    if(typeof requestAnimationFrame!=='function')return;
    stopGlide();
    // 对齐手机原生 fling 衰减（τ=380ms，上限 6.5px/ms）：快划 1～2 下直达终点，硬性夹死不越界。
    let v=Math.min(initialVelocity,6.5),prev=nowMs();
    const step=(ts:number)=>{
      glideRaf=0;
      if(locked||!eligible())return;
      const range=position();if(!range)return;
      const now=Number.isFinite(ts)?ts:nowMs();
      const dt=Math.min(40,Math.max(4,now-prev));prev=now;
      const next=window.scrollY+v*dt;
      if(next>=range.end){hold(range.end);move(range.end);return;}
      move(next);
      v*=Math.exp(-dt/380);
      if(v>0.06)glideRaf=requestAnimationFrame(step);
    };
    glideRaf=requestAnimationFrame(step);
  }
  window.addEventListener('wheel',event=>{
    if(event.ctrlKey)return;
    stopGlide();
    down(event,event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?window.innerHeight:1));
  },{...options,passive:false});
  window.addEventListener('touchstart',event=>{
    stopGlide();
    samples.length=0;
    touchY=event.touches.length===1?event.touches[0].clientY:null;
    if(touchY!==null)pushSample(touchY,nowMs());
  },{...options,passive:true});
  window.addEventListener('touchmove',event=>{
    if(touchY===null||event.touches.length!==1)return;
    const next=event.touches[0].clientY,delta=touchY-next;touchY=next;
    pushSample(next,nowMs());
    // 手机端在断链前向下划时，从首帧 touchmove 接管跟手滚动，避免原生合成器惯性冲过终点后再弹回。
    if(delta>0&&eligible()&&!overlay(event.target)){
      const range=position();
      if(range&&(locked||window.scrollY<=range.end)){
        if(event.cancelable)event.preventDefault();
        if(locked)return;
        if(window.scrollY+delta>=range.end){hold(range.end);move(range.end);}
        else move(window.scrollY+delta);
        return;
      }
    }
    if(delta<0)stopGlide();
    down(event,delta);
  },{...options,passive:false});
  const endTouch=()=>{
    const v=releaseVelocity(nowMs());
    touchY=null;samples.length=0;
    if(!locked&&eligible()&&v>0.12){
      const range=position();
      if(range&&window.scrollY<range.end)startGlide(v);
    }
  };
  window.addEventListener('touchend',endTouch,options);
  window.addEventListener('touchcancel',()=>{touchY=null;samples.length=0;stopGlide();},options);
  window.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||(event.key===' '&&event.shiftKey))return;
    const target=event.target as HTMLElement|null;
    if(target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"]'))return;
    if(event.key===' '&&target?.closest?.('button,a[href],[role="button"]'))return;
    stopGlide();
    const delta=event.key==='ArrowDown'?40:event.key==='PageDown'||event.key===' '?window.innerHeight*.85:event.key==='End'?Infinity:0;
    if(delta<0)stopGlide();
    down(event,delta);
  },options);
  window.addEventListener('scroll',()=>{
    if(!eligible())return;const range=position();if(!range)return;
    const y=window.scrollY;
    if(rewind(y,range)){clear();return;}
    if(locked){ceiling=Math.min(ceiling,y);if(y>ceiling+.5)move(ceiling);}
    else if(y>range.end){hold(range.end);move(range.end);}
  },{...options,passive:true});
  window.addEventListener('resize',suspend,options);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();},options);
  return {
    setReady(value:boolean){ready=value;if(!value){hasFrame=false;suspend();}},
    frame(amount:number){
      if(disposed||!ready)return;
      if(!Number.isFinite(amount)){suspend();return;}
      hasFrame=true;
      if(amount>=1){stopGlide();completed=true;bypassed=false;lastAmount=1;clear();return;}
      completed=false;
      if(amount<=0){
        // 等待触发时也可能超时；必须真正上滚离开演出区后才重新待命。
        const range=position();if(range&&rewind(window.scrollY,range))bypassed=false;
        lastAmount=0;if(!locked)clear();return;
      }
      const reversing=amount<lastAmount;lastAmount=amount;
      const range=position();if(!eligible()||!range)return;
      if(reversing||rewind(window.scrollY,range)){clear();return;}
      hold(Math.min(window.scrollY,range.end));if(window.scrollY>ceiling+.5)move(ceiling);
    },
    dispose(){if(disposed)return;disposed=true;stopGlide();events.abort();clear();if(previous===undefined)delete body.dataset.chainScrollLock;else body.dataset.chainScrollLock=previous;},
  };
}
