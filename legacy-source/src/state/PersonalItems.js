// Transfer boundary for future consumables; key items never enter these bags.
export function transferConsumable(state,from,id,count,positions){
 if(![0,1].includes(from)||!Number.isInteger(count)||count<=0||!positions?.[0]||!positions?.[1])return false;
 if(Math.hypot(positions[0].x-positions[1].x,positions[0].y-positions[1].y)>160)return false;
 const bag=state.personalItems[from],other=state.personalItems[1-from];if((bag[id]??0)<count)return false;
 bag[id]-=count;other[id]=(other[id]??0)+count;return true;
}
