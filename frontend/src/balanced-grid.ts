import {AfterViewInit,Directive,ElementRef,Input,OnChanges,OnDestroy,inject} from '@angular/core';

/** Keep similarly sized cards in balanced rows as the available panel width changes. */
@Directive({selector:'[balancedGrid]',standalone:true})
export class BalancedGrid implements AfterViewInit,OnChanges,OnDestroy {
 @Input() balancedGrid=0;@Input() gridMin=180;
 private element=inject(ElementRef<HTMLElement>);private observer?:ResizeObserver;private frame=0;
 ngAfterViewInit(){this.observer=new ResizeObserver(()=>this.schedule());this.observer.observe(this.element.nativeElement);this.layout();}
 ngOnChanges(){this.schedule();}
 private schedule(){cancelAnimationFrame(this.frame);this.frame=requestAnimationFrame(()=>this.layout());}
 private layout(){const el=this.element.nativeElement,width=el.clientWidth;if(!width)return;const gap=parseFloat(getComputedStyle(el).columnGap)||0;const minimum=matchMedia('(max-width:480px)').matches?110:this.gridMin;const maximum=Math.max(1,Math.floor((width+gap)/(minimum+gap)));const count=Math.max(1,this.balancedGrid);const rows=Math.ceil(count/maximum);const columns=Math.ceil(count/rows);const value='repeat('+columns+', minmax(0, 1fr))';if(el.style.gridTemplateColumns!==value)el.style.gridTemplateColumns=value;}
 ngOnDestroy(){this.observer?.disconnect();cancelAnimationFrame(this.frame);}
}
