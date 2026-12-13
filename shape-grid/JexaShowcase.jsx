// Local Jexa showcase. The checkable feedback is illustrative, not a customer endorsement.
import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';

const sections = ['反馈演示','消息首页','聊天页'];
const feedback=[
  ['会话分类','很快就能找到家人群。','M3 5h7l2 3h9v11H3z'],
  ['查看日程','一眼看清今天的安排。','M4 5h16v16H4zM4 10h16M8 3v4m8-4v4m-8 7h2m4 0h2'],
  ['分享照片','选好照片就能接着聊。','M3 4h18v16H3zM3 16l6-6 5 5 3-3 4 4M15 8h.01']
];
const descriptions=[
  'Jexa 是我正在开发的聊天应用。我把会话、相册和日历放在一起，约好周末见面，顺手就能把上次的合照发给朋友。',
  '最近的会话按工作、家人和群聊分类。往上看是今天的安排，还有刚整理过的照片。',
  '我在打磨消息气泡和输入栏。向上翻旧消息时，我希望每次停下，都能接着刚才那行读下去。'
];

function FeedbackPhone(){
  const phone=useRef(null);
  const [done,setDone]=useState(0);
  const [playing,setPlaying]=useState(true);
  const [round,setRound]=useState(0);
  useEffect(()=>{
    if(!playing) return;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let timer;
    let n=0;
    function tick(){
      n++;
      setDone((1<<n)-1);
      if(n<3) timer=setTimeout(tick,1050);
      else setPlaying(false);
    }
    function motion(){
      if(reduce.matches) {
        clearTimeout(timer);
        setDone(7);setPlaying(false);
      }
    }
    setDone(0);
    // Start the demo when the visitor reaches the phone on the homepage.
    let observer;
    function start(){
      observer?.disconnect();
      timer=setTimeout(tick,920);
    }
    if (reduce.matches) motion();
    else if ("IntersectionObserver" in window) {
      observer=new IntersectionObserver(([entry])=>{
        if (entry.intersectionRatio>=.42) start();
      },{threshold:.42});
      observer.observe(phone.current);
    } else start();
    reduce.addEventListener('change',motion);
    return ()=>{observer?.disconnect();clearTimeout(timer);reduce.removeEventListener('change',motion);};
  },[round,playing]);
  const count=[1,2,4].filter(mask=>done & mask).length;
  return <div ref={phone} className="feedback-ui">
    <div className="phone-status"><b>9:41</b><span/><svg viewBox="0 0 37 12" width="34" fill="currentColor"><path d="M0 7h2v4H0zM4 5h2v6H4zm4-2h2v8H8zm4-2h2v10h-2z"/><rect x="19" y="2" width="15" height="8" rx="2"/><path d="M35 4h1v4h-1z"/></svg></div>
    <div className="fb-title"><img src="jexa.png" alt="" /> Jexa</div>
    <div className="fb-head"><b>体验反馈</b><span>{count} / 3</span></div>
    <div className="fb-progress"><span style={{width:(count/3*100)+'%'}}/></div>
    <div className="fb-list">
      {feedback.map(([title,review,path],i)=>{
        const checked=!!(done&(1<<i));
        return <button key={title} type="button" aria-pressed={checked} onClick={()=>{setPlaying(false);setDone(n=>n^(1<<i));}}>
          <svg className="fb-subject" viewBox="0 0 24 24"><path d={path}/></svg>
          <span><b>{title}</b><span>{review}</span></span>
          <span className="fb-check"><svg viewBox="0 0 18 18"><path pathLength="1" d="m3 9 4 4 8-9"/></svg></span>
        </button>;
      })}
    </div>
    <button type="button" className="fb-again" onClick={()=>{setRound(n=>n+1);setPlaying(true);}}>重新演示 <svg viewBox="0 0 24 24"><path d="M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6"/></svg></button>
    <div className="fb-home"/>
  </div>;
}

function JexaShowcase(){
  const [tab,setTab]=useState(0);
  return <div className="jexa-split">
    <div className="jexa-copy">
      <h3 id="jexa-title"><img src="jexa.png" alt=""/>Jexa <span className="status">开发中</span></h3>
      <div className="jexa-tagline">聊聊今天，<br/>分享<span>这一刻。</span></div>
      <p aria-live="polite">{descriptions[tab]}</p>
      <div className="jexa-tabs" role="group" aria-label="选择手机演示界面">
        {sections.map((s,i)=><button type="button" key={s} data-screen={['feedback','messages','chat'][i]} aria-pressed={i===tab} onClick={()=>setTab(i)}>{s}</button>)}
      </div>
      <small>Flutter · SwiftUI　/　{tab===0 ? '示例反馈' : '开发版界面'}</small>
    </div>
    <div className="jexa-stage">
      <div className="jexa-device">
        <div key={tab} className="jexa-display">
          {tab===0 ? <FeedbackPhone/> : <img src={tab===1?'messages-light.png':'chat-light.png'} alt={'Jexa '+sections[tab]+'演示图'}/>}
        </div>
      </div>
    </div>
  </div>;
}

export function mountJexa(article) {
  const root=createRoot(article);
  root.render(<JexaShowcase/>);
  return ()=>root.unmount();
}
