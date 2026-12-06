// Motion is render-only: no changes to position, velocity, collision, or input.
export function birdMotion(time,index,moving,back){
 const phase=time/340*Math.PI*2+index*Math.PI,step=(Math.floor(time/170)+index)%2;
 return {frame:`${index?'peb':'pip'}${back?'Back':''}${step}`,phase,bounce:moving?-Math.abs(Math.sin(phase))*1.8:0,breath:moving?0:Math.sin(time/650+index)*.012,lift:[Math.max(0,Math.sin(phase))*5,Math.max(0,-Math.sin(phase))*5]};
}
