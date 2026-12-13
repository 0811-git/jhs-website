// Original local type-and-complete animation for the two-line portfolio wordmark.
import React, {useEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import {createRoot} from 'react-dom/client';

const names = ['蒋沪昇','Pxander'];
const full = {typed:5, index:0, count:3, phase:'hold'};

function Headline({heading, prefix}) {
  const [frame,setFrame] = useState(full);
  useEffect(()=>{
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let timer, visible = false, running = false;
    function start(){
      let index=0, i=0;
      const step=(fn,ms)=>{ timer=setTimeout(fn,ms); };
      function type(){
        setFrame({typed:i, index, count:0, phase:'type'});
        if(i===5) return step(suggest,230);
        i++;
        step(type,i===4 ? 180 : 95);
      }
      function suggest(count=1) {
        const word=names[index];
        setFrame({typed:5,index,count,phase:'ghost'});
        if(count<word.length) return step(()=>suggest(count+1),index ? 65 : 120);
        step(()=>{
          setFrame({typed:5,index,count,phase:'accept'});
          step(()=>{
            setFrame({typed:5,index,count,phase:'hold'});
            step(()=>{
              setFrame({typed:5,index,count,phase:'select'});
              step(()=>{index=1-index; suggest();},330);
            },index===0 ? 6300 : 2700);
          },540);
        },660);
      }
      type();
    }
    function sync(){
      const play=visible && !document.hidden && !reduce.matches;
      if(play===running) return;
      running=play;
      clearTimeout(timer);
      if(play) start();
      else setFrame(full);
    }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;sync();
    });
    observer.observe(heading);
    document.addEventListener('visibilitychange',sync);
    reduce.addEventListener('change',sync);
    return ()=>{
      clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener('visibilitychange',sync);
      reduce.removeEventListener('change',sync);
    };
  },[heading]);
  const {typed,index,count,phase}=frame;
  const word=names[index];
  return <>
    {createPortal(<span className={'hello-ink '+phase}>{'你好，我是'.slice(0,typed)}</span>, prefix)}
    <span className={'suggestion '+phase+(index?' latin':'')}>
      {phase==='ghost' && <i className="suggest-caret"/>}
      {word.slice(0,count)}
    </span>
  </>;
}

export function mountHeadline(){
  const heading=document.getElementById('hello');
  const prefix=document.getElementById('hello-prefix');
  const slot=document.getElementById('name-slot');
  if(!heading || !prefix || !slot) return;
  prefix.replaceChildren();
  createRoot(slot).render(<Headline heading={heading} prefix={prefix}/>);
}