import {Component,Directive,Injectable,Input,ElementRef,ViewChild,AfterViewInit,OnDestroy,OnChanges,inject,effect,signal,Injector,runInInjectionContext} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {fieldHelp,helpTopic,normalizeHelp,HelpSection} from './help-content';

@Injectable({providedIn:'root'})
export class HelpState {
 readonly enabled=signal(true);readonly opened=signal(false);readonly selection=signal({title:'',body:''});
 context=()=> 'login';opener:HTMLElement|null=null;
 show(opener:HTMLElement,title='',body=''):void{this.opener=opener;this.selection.set({title,body});this.opened.set(true);}
 close(restore=true):void{const opener=this.opener;this.opened.set(false);this.selection.set({title:'',body:''});this.opener=null;if(restore)queueMicrotask(()=>{const target=opener?.isConnected&&opener.getClientRects().length?opener:document.querySelector<HTMLElement>('[aria-label="Open page help"]');target?.focus();});}
}

@Component({selector:'app-info',standalone:true,template:`<span class="info-wrap"><button type="button" class="info" [attr.aria-label]="text||'Help for '+heading" [attr.title]="'Open help'+(heading?': '+heading:'')" aria-controls="context-help-panel" [attr.aria-expanded]="help.opened()&&help.opener===button" #button (click)="help.show(button,heading,text)"><i aria-hidden="true" class="bi bi-info-circle"></i></button></span>`})
export class Info { @Input() text='';@Input() heading='';help=inject(HelpState); }

// Buttons are siblings of labels/headings, preserving their accessible names and form associations.
export function helpButton(anchor:HTMLElement,help:HelpState,readLabel:()=>string,name='',control?:HTMLElement):()=>void{
 const button=document.createElement(anchor.closest('fieldset')?'a':'button');if(button instanceof HTMLButtonElement)button.type='button';else{button.setAttribute('role','button');button.tabIndex=0;}button.className='info context-info';button.setAttribute('aria-controls','context-help-panel');
 const icon=document.createElement('i');icon.className='bi bi-info-circle';icon.setAttribute('aria-hidden','true');button.appendChild(icon);
 const title=()=>readLabel().replace(/\*/g,'').replace(/\s+/g,' ').trim();
 const update=()=>{button.setAttribute('aria-label','Help for '+title());button.title='Open help: '+title();};update();
 const click=()=>{const details:string[]=[];if(control?.hasAttribute('required'))details.push('This field is required.');for(const [attribute,label] of [['minlength','Minimum characters'],['maxlength','Maximum characters'],['min','Minimum value'],['max','Maximum value']]){const bound=control?.getAttribute(attribute);if(bound!==null&&bound!==undefined)details.push(label+': '+bound+'.');}if(control?.hasAttribute('multiple'))details.push('Several choices can be selected.');if(control?.matches(':disabled'))details.push('This control is currently unavailable: complete its prerequisite selection or review the authority required for editing.');help.show(button,title(),[fieldHelp(title(),name,help.context()),...details].join(' '));};const key=(event:Event)=>{if(event instanceof KeyboardEvent&&!(button instanceof HTMLButtonElement)&&['Enter',' '].includes(event.key)){event.preventDefault();button.click();}};button.addEventListener('keydown',key);button.addEventListener('click',click);anchor.after(button);anchor.classList.add('context-label');
 const observer=new MutationObserver(update);observer.observe(anchor,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-label']});
 const watch=effect(()=>{button.hidden=!help.enabled();button.setAttribute('aria-expanded',String(help.opened()&&help.opener===button));help.selection();});
 return()=>{watch.destroy();observer.disconnect();button.removeEventListener('click',click);button.removeEventListener('keydown',key);button.remove();anchor.classList.remove('context-label');};
}

@Directive({selector:'h1,h2,h3',standalone:true})
export class HeadingHelp implements AfterViewInit,OnDestroy {
 private el=inject(ElementRef<HTMLElement>);private help=inject(HelpState);private injector=inject(Injector);private destroy?:()=>void;
 ngAfterViewInit(){const el=this.el.nativeElement;if(el.closest('.login-card'))return;this.destroy=runInInjectionContext(this.injector,()=>helpButton(el,this.help,()=>{const copy=el.cloneNode(true)as HTMLElement;copy.querySelectorAll('.badge').forEach(e=>e.remove());return copy.textContent??'';}));}
 ngOnDestroy(){this.destroy?.();}
}

@Component({selector:'app-help-panel',standalone:true,imports:[CommonModule,FormsModule],template:`
<aside #panel id="context-help-panel" popover="manual" aria-label="Contextual help" [hidden]="!help.opened()">
 <header class="help-heading"><div><span class="eyebrow">JSC TICKETING / HELP</span><h2 #heading tabindex="-1">{{guide.title}}</h2></div><button type="button" class="icon-button" aria-label="Close help" title="Close help (Escape)" (click)="help.close()"><i class="bi bi-x-lg" aria-hidden="true"></i></button></header>
 <div class="help-body"><p class="help-intro">{{guide.intro}}</p>
 <section class="help-selected" *ngIf="help.selection().body"><h3>{{help.selection().title||'Selected control'}}</h3><p>{{help.selection().body}}</p></section>
 <label for="help-search">Find in this page guide</label><div class="help-search"><i class="bi bi-search" aria-hidden="true"></i><input id="help-search" type="search" [(ngModel)]="search" placeholder="Search a field, action or term" autocomplete="off"><button type="button" class="icon-button" *ngIf="search" aria-label="Clear help search" (click)="search=''"> <i class="bi bi-x" aria-hidden="true"></i></button></div>
 <p class="muted small" role="status">{{sections.length}} {{sections.length===1?'section':'sections'}}</p>
 <nav class="help-contents" aria-label="Help contents"><button type="button" *ngFor="let section of sections;index as i" (click)="jump(i)">{{section.title}}</button></nav>
 <section *ngFor="let section of sections;index as i" [id]="'help-section-'+i" class="help-section"><h3 tabindex="-1">{{section.title}}</h3><p>{{section.body}}</p></section>
 <div *ngIf="!sections.length" class="help-empty"><i class="bi bi-search" aria-hidden="true"></i><p>No explanation matches this search. Try a field label, action name or a shorter term.</p><button type="button" class="link" (click)="search=''">Show all sections</button></div>
 </div><footer class="help-footer"><i class="bi bi-info-circle" aria-hidden="true"></i>Help explains this screen. It does not change data or permissions.</footer>
</aside>`})
export class HelpPanel implements AfterViewInit,OnChanges,OnDestroy {
 @Input() context='login';@Input() enabled=true;
 @ViewChild('panel') panel?:ElementRef<HTMLElement>;@ViewChild('heading') heading?:ElementRef<HTMLElement>;
 help=inject(HelpState);private host=inject(ElementRef<HTMLElement>);private home?:Comment;private lastOpener:HTMLElement|null=null;private wasOpen=false;search='';
 get guide(){return helpTopic(this.context);}
 get sections():HelpSection[]{const q=normalizeHelp(this.search);return this.guide.sections.filter(s=>!q||normalizeHelp(s.title+' '+s.body).includes(q));}
 constructor(){effect(()=>{const open=this.help.opened();this.help.selection();queueMicrotask(()=>open?this.present():this.dismiss());});}
 ngAfterViewInit(){this.home=document.createComment('context-help-home');this.host.nativeElement.before(this.home);document.addEventListener('keydown',this.keyboard,true);}
 ngOnChanges(){this.help.enabled.set(this.enabled);this.search='';if(this.help.opened()){this.help.selection.set({title:'',body:''});queueMicrotask(()=>this.present());}}
 private present(){const panel=this.panel?.nativeElement;if(!panel)return;
  const dialogs=Array.from(document.querySelectorAll<HTMLDialogElement>('dialog[open]'));const parent=dialogs.at(-1)??this.home?.parentElement;
  if(parent&&this.host.nativeElement.parentElement!==parent){if(panel.matches(':popover-open'))panel.hidePopover();parent.appendChild(this.host.nativeElement);}
  document.body.classList.add('context-help-open');for(const dialog of dialogs)dialog.classList.add('with-context-help');
  if(!panel.matches(':popover-open'))panel.showPopover();
  if(!this.wasOpen||this.lastOpener!==this.help.opener){this.search='';this.heading?.nativeElement.focus();panel.querySelector('.help-body')?.scrollTo(0,0);}
  this.wasOpen=true;this.lastOpener=this.help.opener;
 }
 private dismiss(){const panel=this.panel?.nativeElement;if(panel?.matches(':popover-open'))panel.hidePopover();document.body.classList.remove('context-help-open');document.querySelectorAll('.with-context-help').forEach(el=>el.classList.remove('with-context-help'));if(this.home?.parentNode)this.home.after(this.host.nativeElement);this.wasOpen=false;this.lastOpener=null;this.search='';}
 jump(index:number){const section=this.panel?.nativeElement.querySelector<HTMLElement>('#help-section-'+index+' h3');section?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});section?.focus({preventScroll:true});}
 private keyboard=(event:KeyboardEvent)=>{if(!this.help.opened())return;if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();this.help.close();}else if(event.key==='Tab'&&matchMedia('(max-width:760px)').matches){const elements=Array.from(this.panel?.nativeElement.querySelectorAll<HTMLElement>('button,input')??[]).filter(el=>el.getClientRects().length&&!(el as HTMLButtonElement).disabled);const first=elements[0],last=elements.at(-1);if(event.shiftKey&&(document.activeElement===first||document.activeElement===this.heading?.nativeElement)){event.preventDefault();last?.focus();}else if(!elements.includes(document.activeElement as HTMLElement)&&document.activeElement!==this.heading?.nativeElement){event.preventDefault();(event.shiftKey?last:first)?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}}};
 ngOnDestroy(){document.removeEventListener('keydown',this.keyboard,true);this.dismiss();this.home?.remove();}
}
