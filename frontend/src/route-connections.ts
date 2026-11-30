import {AfterViewInit,Directive,ElementRef,Input,OnChanges,OnDestroy,inject} from '@angular/core';

/** Draw the published connections against the cards' actual responsive positions. */
@Directive({selector:'[routeConnections]',standalone:true})
export class RouteConnections implements AfterViewInit,OnChanges,OnDestroy {
 @Input() routeConnections:any[]=[];@Input() focusedRoute='';
 private el:ElementRef<HTMLElement>=inject(ElementRef);private resize?:ResizeObserver;private children?:MutationObserver;private svg?:SVGSVGElement;private frame=0;private marker='route-arrow-'+crypto.randomUUID();
 ngAfterViewInit(){this.svg=document.createElementNS('http://www.w3.org/2000/svg','svg');this.svg.classList.add('responsive-route-lines');this.svg.setAttribute('aria-hidden','true');Object.assign(this.svg.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'0'});this.el.nativeElement.appendChild(this.svg);this.resize=new ResizeObserver(()=>this.schedule());this.resize.observe(this.el.nativeElement);this.watchCards();this.children=new MutationObserver(()=>{this.watchCards();this.schedule();});this.children.observe(this.el.nativeElement,{childList:true});this.schedule();}
 ngOnChanges(){this.schedule();}
 private watchCards(){this.el.nativeElement.querySelectorAll('[data-route-node]').forEach(card=>this.resize?.observe(card));}
 private schedule(){cancelAnimationFrame(this.frame);this.frame=requestAnimationFrame(()=>this.draw());}
 private draw(){if(!this.svg)return;const root=this.el.nativeElement,box=root.getBoundingClientRect();if(!box.width||!box.height)return;this.svg.setAttribute('viewBox','0 0 '+box.width+' '+box.height);this.svg.replaceChildren();
  const ns='http://www.w3.org/2000/svg',defs=document.createElementNS(ns,'defs'),marker=document.createElementNS(ns,'marker');marker.id=this.marker;for(const[key,value]of Object.entries({viewBox:'0 0 10 10',refX:'8',refY:'5',markerWidth:'6',markerHeight:'6',orient:'auto-start-reverse'}))marker.setAttribute(key,value);const arrow=document.createElementNS(ns,'path');arrow.setAttribute('d','M 0 0 L 10 5 L 0 10 z');arrow.setAttribute('fill','#527e65');marker.appendChild(arrow);defs.appendChild(marker);this.svg.appendChild(defs);
  const cards=new Map<string,DOMRect>();root.querySelectorAll<HTMLElement>('[data-route-node]').forEach(card=>cards.set(card.dataset['routeNode']!,card.getBoundingClientRect()));
  const links=[...this.routeConnections].sort((a,b)=>Number(a.from===this.focusedRoute||a.to===this.focusedRoute)-Number(b.from===this.focusedRoute||b.to===this.focusedRoute));
  for(const edge of links){const a=cards.get(edge.from),b=cards.get(edge.to);if(!a||!b||a===b)continue;const same=Math.abs(a.top-b.top)<4,adjacent=same&&b.left>a.right&&b.left-a.right<48;let d:string;
   if(adjacent){const x=a.right-box.left+2,y=(a.top+a.bottom)/2-box.top,tx=b.left-box.left-3,ty=(b.top+b.bottom)/2-box.top;d=`M ${x} ${y} L ${tx} ${ty}`;}
   else{const x=(a.left+a.right)/2-box.left,y=a.bottom-box.top+2,tx=(b.left+b.right)/2-box.left,ty=(same?b.bottom:b.top)-box.top+(same?3:-3),lane=box.width-4;
    if(same)d=`M ${x} ${y} V ${y+10} H ${tx} V ${ty}`;
    else if(b.top-a.bottom<70){const mid=(y+ty)/2;d=`M ${x} ${y} C ${x} ${mid}, ${tx} ${mid}, ${tx} ${ty}`;}
    else d=`M ${x} ${y} V ${y+10} H ${lane} V ${ty-10} H ${tx} V ${ty}`;
   }
   const path=document.createElementNS(ns,'path'),focused=edge.from===this.focusedRoute||edge.to===this.focusedRoute;path.setAttribute('d',d);path.setAttribute('fill','none');path.setAttribute('stroke','#527e65');path.setAttribute('stroke-width',focused?'2':'1.25');path.setAttribute('opacity',focused?'1':'.28');if(!focused)path.setAttribute('stroke-dasharray','3 3');path.setAttribute('marker-end','url(#'+this.marker+')');path.dataset['from']=edge.from;path.dataset['to']=edge.to;this.svg.appendChild(path);
  }
 }
 ngOnDestroy(){cancelAnimationFrame(this.frame);this.resize?.disconnect();this.children?.disconnect();this.svg?.remove();}
}
