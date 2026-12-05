// Pure dialogue ownership/progression. UI overlays do not own quest state.
export class DialogueSession {
 constructor(){this.reset();}
 reset(){this.active=false;this.owner=null;this.definition=null;this.index=0;this.selection=0;}
 open(definition,owner){if(this.active||!definition?.lines?.length)return false;this.definition=definition;this.owner=owner;this.index=0;this.active=true;return true;}
 get blocking(){return this.active&&!(this.definition.presentation==='bubble'&&this.definition.blocking===false&&!this.definition.onComplete&&!this.definition.reward&&!this.definition.choices?.length);}
 get line(){if(!this.active)return null;const value=this.definition.lines[this.index];return typeof value==='string'?{speaker:this.definition.name,text:value}:value;}
 select(owner,direction){if(!this.active||owner!==this.owner||this.index<this.definition.lines.length-1)return false;const count=this.definition.choices?.length??0;if(!count)return false;this.selection=(this.selection+direction+count)%count;return true;}
 advance(owner){if(!this.active||(owner!==this.owner&&(!this.definition.sharedAdvance||(this.definition.choices?.length&&this.index===this.definition.lines.length-1))))return false;if(this.index<this.definition.lines.length-1){this.index++;return true;}const selectedBy=this.owner,done=this.definition.onComplete,choice=this.definition.choices?.[this.selection];this.reset();choice?.onSelect?.(selectedBy);done?.(choice);return true;}
 cancel(owner){if(!this.active||owner!==this.owner||this.definition.cancelable===false)return false;this.reset();return true;}
}
