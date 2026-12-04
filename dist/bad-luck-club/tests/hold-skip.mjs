import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HoldSkip } from '../title/src/hold-skip.js';
test('confirmation carryover cannot skip until released',()=>{const s=new HoldSkip(); assert.equal(s.update(true,0),0);assert.equal(s.update(true,5000),0);s.update(false,5001);s.update(true,6000);assert.equal(s.update(true,7500),1);});
test('short press cancels and repeated samples do not accelerate',()=>{const s=new HoldSkip();s.update(false,0);s.update(true,100);for(let i=0;i<100;i++)assert.equal(s.update(true,200),1/15);assert.equal(s.update(false,900),0);s.update(true,1000);assert.equal(s.update(true,2000),2/3);assert.equal(s.update(true,2500),1);});
test('blur/disconnect reset requires release and rearming',()=>{const s=new HoldSkip();s.update(false,0);s.update(true,100);s.update(true,1500,false);assert.equal(s.update(true,4000),0);s.update(false,4100);s.update(true,4200);assert.equal(s.update(true,5700),1);});
