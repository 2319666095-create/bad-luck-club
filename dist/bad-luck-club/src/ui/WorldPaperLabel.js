export const WORLD_PAPER = 'ui-narrative-paper';

export function worldPaperLabel(scene,x,y,text,{fontSize=19,depth=9000}={}){
 const paper=scene.add.image(x,y,WORLD_PAPER).setDepth(depth-0.01).setVisible(false);
 const label=scene.add.text(x,y,text,{
  fontFamily:'Patrick Hand',fontSize:`${fontSize}px`,color:'#f8ebd6',padding:{x:14,y:8}
 }).setOrigin(.5).setDepth(depth).setVisible(Boolean(text));

 const sync=()=>{
  paper.setVisible(label.visible&&Boolean(label.text));
  if(paper.visible){
   paper.setPosition(label.x,label.y).setDisplaySize(label.width+10,label.height+6);
  }
 };
 scene.events.on('postupdate',sync);
 label.once('destroy',()=>{scene.events.off('postupdate',sync);if(paper.scene)paper.destroy();});
 return label;
}
