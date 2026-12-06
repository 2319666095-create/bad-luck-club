export function fortuneMeter(value=0){const n=Math.max(0,Math.min(15,Number.isFinite(value)?value:0));return '▰'.repeat(Math.floor(n))+(n%1?'◧':'')+'▱'.repeat(15-Math.ceil(n));}
